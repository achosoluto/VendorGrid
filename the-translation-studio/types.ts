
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
  notes: string;
  status: 'queued' | 'drafting' | 'complete' | 'error';
  progress: number;
  lastModified: number;
}

export interface Project {
  id: string; // SHA-256 hash of filename + timestamp
  fileName: string;
  targetLanguage: string;
  createdAt: number;
  updatedAt: number;
  status: 'active' | 'archived' | 'completed';
  currentStep: AppStep;
  chapters: Chapter[];
  glossary: GlossaryItem[];
  activeChapterIndex?: number;
  metadata: {
    lastOpenedAt: number;
    totalTokensUsed: number;
    totalApiCalls: number;
  };
}

export interface GeminiConfig {
  model: string;
  targetLanguage: string;
}
