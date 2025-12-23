
import { GoogleGenAI, Type } from "@google/genai";
import { GlossaryItem, Chapter, GeminiConfig } from "../types";

const MODEL_NAME = 'gemini-2.5-pro';

export class TranslationService {
  private ai: GoogleGenAI;

  constructor(apiKey?: string) {
    const key = apiKey || process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error(
        'GEMINI_API_KEY is not set. Please create a .env.local file with GEMINI_API_KEY=your_key'
      );
    }
    this.ai = new GoogleGenAI({ apiKey: key });
  }

  /**
   * Scans text to extract key terminology for the glossary.
   * Samples from beginning, middle, and end to capture terms throughout the document.
   */
  async extractGlossary(text: string, targetLanguage: string): Promise<GlossaryItem[]> {
    // Sample from multiple parts of the document for better coverage
    const SAMPLE_SIZE = 8000;
    const totalLength = text.length;
    
    let sample = '';
    if (totalLength <= SAMPLE_SIZE) {
      sample = text;
    } else {
      // Sample from beginning, middle, and end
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

    const items = JSON.parse(response.text || '[]');
    return items.map((item: any, idx: number) => ({
      ...item,
      id: `term-${idx}`,
      approved: false
    }));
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

    const prompt = `Translate the following text into ${targetLanguage}. 
    Maintain the original tone and formatting. 
    Crucially, use the following glossary for consistency:
    ${approvedGlossary}

    Source Text:
    ${chapter.sourceText}`;

    const response = await this.ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
    });

    return response.text || "Translation failed.";
  }

  /**
   * Regenerates a selection with specific feedback.
   */
  async regenerateSelection(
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
}

const getApiKey = () => {
  const key = (import.meta.env?.VITE_GEMINI_API_KEY as string) || (import.meta.env?.GEMINI_API_KEY as string);
  return key;
};

export const translationService = new TranslationService(getApiKey());
