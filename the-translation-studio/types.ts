
export type AppStep = 'upload' | 'glossary' | 'dashboard' | 'editor';

export interface GlossaryItem {
  id: string;
  source: string;
  target: string;
  frequency: number;
  context: string;
  approved: boolean;
}

export interface Chapter {
  id: string;
  title: string;
  sourceText: string;
  translatedText: string;
  status: 'queued' | 'drafting' | 'complete' | 'error';
  progress: number;
}

export interface TranslationProject {
  fileName: string;
  targetLanguage: string;
  glossary: GlossaryItem[];
  chapters: Chapter[];
  currentStep: AppStep;
}

export interface GeminiConfig {
  model: string;
  targetLanguage: string;
}
