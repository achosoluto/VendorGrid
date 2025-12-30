
import { GoogleGenAI, Type } from "@google/genai";
import { GlossaryItem, Chapter, GeminiConfig } from "../types";
import { cacheService, CacheStatistics } from './cacheService';
import { getGroup } from './abTestService';

// Re-export types for components
export type { CacheStatistics };

const MODEL_NAME = 'gemini-2.5-pro';

// Singleton instance that can be reinitialized with a new API key
let translationServiceInstance: TranslationService | null = null;

export class TranslationService {
  private ai: GoogleGenAI;

  constructor(apiKey?: string) {
    const key = apiKey || this.getStoredApiKey() || process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error(
        'GEMINI_API_KEY is not set. Please create a .env.local file with GEMINI_API_KEY=your_key or enter your API key in Settings.'
      );
    }
    this.ai = new GoogleGenAI({ apiKey: key });
  }

  // Get API key from localStorage (user-provided) or environment variables
  private getStoredApiKey(): string | null {
    if (typeof window !== 'undefined') {
      const storedKey = localStorage.getItem('translation-studio-gemini-api-key');
      if (storedKey) {
        return storedKey;
      }
    }
    return (import.meta.env?.VITE_GEMINI_API_KEY as string) || (import.meta.env?.GEMINI_API_KEY as string);
  }

  static updateApiKey(apiKey: string): void {
    translationServiceInstance = new TranslationService(apiKey);
  }

  static getInstance(): TranslationService {
    if (!translationServiceInstance) {
      translationServiceInstance = new TranslationService();
    }
    return translationServiceInstance;
  }

  /**
    * Scans text to extract key terminology for the glossary.
    */
   async extractGlossary(text: string, targetLanguage: string): Promise<GlossaryItem[]> {
     const cacheKey = await cacheService.generateKey(text, targetLanguage, [], 'extractGlossary');
     const abGroup = getGroup();

     if (abGroup === 'control') {
       return await this.extractGlossaryFromAPI(text, targetLanguage);
     }

     const cached = await cacheService.get(cacheKey);
     if (cached) return cached;

     const validatedItems = await this.extractGlossaryFromAPI(text, targetLanguage);

     await cacheService.put(cacheKey, validatedItems, {
       operation: 'extractGlossary',
       sourceLength: text.length,
       targetLanguage,
       glossarySize: 0,
       tokensUsed: 0,
       timestamp: Date.now(),
       hitCount: 0,
       sizeBytes: 0
     });

     return validatedItems;
   }

   private async extractGlossaryFromAPI(text: string, targetLanguage: string): Promise<GlossaryItem[]> {
     const SAMPLE_SIZE = 8000;
     const totalLength = text.length;

     let sample = '';
     if (totalLength <= SAMPLE_SIZE) {
       sample = text;
     } else {
       const beginning = text.slice(0, SAMPLE_SIZE / 3);
       const middleStart = Math.floor(totalLength / 2 - SAMPLE_SIZE / 6);
       const middle = text.slice(middleStart, middleStart + SAMPLE_SIZE / 3);
       const endStart = Math.max(totalLength - SAMPLE_SIZE / 3, Math.floor(totalLength * 0.66));
       const end = text.slice(endStart);
       sample = `${beginning}\n\n[MIDDLE SECTION]\n\n${middle}\n\n[END SECTION]\n\n${end}`;
     }

     const response = await this.ai.models.generateContent({
       model: MODEL_NAME,
       contents: `Analyze the following text and identify key terms (names, technical jargon, repeated concepts) that require consistent translation into ${targetLanguage}. Provide the source term, a suggested translation, and a brief snippet of context where it appeared.`,
       config: {
         responseMimeType: "application/json",
         responseSchema: {
           type: Type.ARRAY,
           items: {
             type: Type.OBJECT,
             properties: {
               source: { type: Type.STRING },
               target: { type: Type.STRING },
               frequency: { type: Type.NUMBER },
               context: { type: Type.STRING },
             },
             required: ["source", "target", "frequency", "context"],
           }
         }
       }
     });

     const rawItems = JSON.parse(response.text || '[]');
     const validatedItems: GlossaryItem[] = [];

     for (let i = 0; i < rawItems.length; i++) {
       const item = rawItems[i];
       const sourceTerm = item.source?.trim();
       if (!sourceTerm) continue;

       if (this.termExistsInText(text, sourceTerm)) {
         validatedItems.push({
           id: `term-${i}`,
           source: sourceTerm,
           target: item.target || '',
           frequency: this.calculateTermFrequency(text, sourceTerm),
           context: this.extractTermContext(text, sourceTerm),
           approved: false
         });
       }
     }

     return validatedItems;
   }

   private termExistsInText(text: string, term: string): boolean {
     const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
     const regex = new RegExp(`\\b${escapedTerm}\\b`, 'i');
     return regex.test(text);
   }

   private calculateTermFrequency(text: string, term: string): number {
     const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
     const regex = new RegExp(`\\b${escapedTerm}\\b`, 'gi');
     const matches = text.match(regex);
     return matches ? matches.length : 0;
   }

   private extractTermContext(text: string, term: string): string {
     const escapedTerm = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
     const regex = new RegExp(`\\b${escapedTerm}\\b`, 'i');
     const match = regex.exec(text);
     if (!match) return '';
     
     const index = match.index;
     const start = Math.max(0, index - 50);
     const end = Math.min(text.length, index + term.length + 50);
     let context = text.slice(start, end).trim();
     if (start > 0) context = '...' + context;
     if (end < text.length) context = context + '...';
     return context;
   }

   /**
     * Translates a specific chapter using the approved glossary.
     */
   async translateChapter(
     chapter: Chapter,
     targetLanguage: string,
     glossary: GlossaryItem[]
   ): Promise<string> {
     const approvedGlossary = glossary
       .filter(g => g.approved)
       .map(g => `${g.source} -> ${g.target}`)
       .join('\n');

     const cacheKey = await cacheService.generateKey(chapter.sourceText, targetLanguage, approvedGlossary.split('\n'), 'translateChapter');
     const abGroup = getGroup();

     if (abGroup === 'control') {
       return await this.translateChapterFromAPI(chapter.sourceText, targetLanguage, approvedGlossary);
     }

     const cached = await cacheService.get(cacheKey);
     if (cached) return cached;

     const result = await this.translateChapterFromAPI(chapter.sourceText, targetLanguage, approvedGlossary);

     await cacheService.put(cacheKey, result, {
       operation: 'translateChapter',
       sourceLength: chapter.sourceText.length,
       targetLanguage,
       glossarySize: approvedGlossary.split('\n').length,
       tokensUsed: 0,
       timestamp: Date.now(),
       hitCount: 0,
       sizeBytes: 0
     });

     return result;
   }

   private async translateChapterFromAPI(sourceText: string, targetLanguage: string, approvedGlossary: string): Promise<string> {
     const prompt = `Translate the following text into ${targetLanguage}.
      Maintain the original tone and formatting.
      Crucially, use the following glossary for consistency:
      ${approvedGlossary}

      Source Text:
      ${sourceText}`;

     const response = await this.ai.models.generateContent({
       model: MODEL_NAME,
       contents: prompt,
     });

     return response.text || "Translation failed.";
   }

   async regenerateSelection(
     source: string,
     target: string,
     feedback: string,
     targetLanguage: string
   ): Promise<string> {
     const cacheKey = await cacheService.generateKey(`${source}|${target}|${feedback}`, targetLanguage, [], 'regenerateSelection');
     const abGroup = getGroup();

     if (abGroup === 'control') {
       return await this.regenerateSelectionFromAPI(source, target, feedback, targetLanguage);
     }

     const cached = await cacheService.get(cacheKey);
     if (cached) return cached;

     const result = await this.regenerateSelectionFromAPI(source, target, feedback, targetLanguage);

     await cacheService.put(cacheKey, result, {
       operation: 'regenerateSelection',
       sourceLength: source.length + target.length + feedback.length,
       targetLanguage,
       glossarySize: 0,
       tokensUsed: 0,
       timestamp: Date.now(),
       hitCount: 0,
       sizeBytes: 0
     });

     return result;
   }

   private async regenerateSelectionFromAPI(
     source: string,
     target: string,
     feedback: string,
     targetLanguage: string
   ): Promise<string> {
     const prompt = `I am translating from English to ${targetLanguage}.
      Original Source: "${source}"
      Current Translation: "${target}"
      Feedback: "${feedback}"
      Please provide an improved translation based on this feedback.`;

     const response = await this.ai.models.generateContent({
       model: MODEL_NAME,
       contents: prompt,
     });

     return response.text || target;
   }

   async getCacheStats(): Promise<CacheStatistics> {
     return cacheService.getStatistics();
   }

   async clearCache(): Promise<void> {
     await cacheService.clear();
   }

   async invalidateCache(glossaryId?: string): Promise<void> {
     if (glossaryId) {
       await cacheService.clearByPattern(new RegExp(`translateChapter.*${glossaryId}`));
     } else {
       await cacheService.clear();
     }
   }
 }

export const getTranslationService = (): TranslationService => {
  return TranslationService.getInstance();
};

export const translationService = TranslationService.getInstance();
