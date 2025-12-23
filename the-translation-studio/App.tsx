
import React, { useState, useEffect } from 'react';
import { TranslationProject, GlossaryItem, Chapter } from './types';
import { translationService } from './services/geminiService';

// View Components
import Landing from './components/Landing';
import Workbench from './components/Workbench';
import Dashboard from './components/Dashboard';
import Editor from './components/Editor';

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
           (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  const [project, setProject] = useState<TranslationProject>({
    fileName: '',
    targetLanguage: 'Korean',
    glossary: [],
    chapters: [],
    currentStep: 'upload'
  });

  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // --- Handlers ---

  const handleFileUpload = async (fileName: string, content: string, targetLanguage: string) => {
    setIsProcessing(true);
    try {
      const chunks = content.split(/\n\n+/);
      const chapters: Chapter[] = chunks.map((chunk, i) => ({
        id: `ch-${i}`,
        title: `Section ${i + 1}`,
        sourceText: chunk,
        translatedText: '',
        status: 'queued',
        progress: 0
      }));

      const glossary = await translationService.extractGlossary(content, targetLanguage);
      
      setProject(prev => ({
        ...prev,
        fileName,
        targetLanguage,
        chapters,
        glossary,
        currentStep: 'glossary'
      }));
    } catch (error) {
      console.error("Upload failed", error);
      alert("Failed to process file. Please check your API key and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApproveGlossary = (updatedGlossary: GlossaryItem[]) => {
    setProject(prev => ({
      ...prev,
      glossary: updatedGlossary,
      currentStep: 'dashboard'
    }));
  };

  const BATCH_SIZE = 3;

  const startTranslation = async () => {
    setProject(prev => ({ ...prev, currentStep: 'dashboard' }));
    
    const incompleteChapters = project.chapters.filter(c => c.status !== 'complete');
    
    // Process in batches for parallel translation
    for (let i = 0; i < incompleteChapters.length; i += BATCH_SIZE) {
      const batch = incompleteChapters.slice(i, i + BATCH_SIZE);
      
      // Mark all in batch as drafting
      setProject(prev => ({
        ...prev,
        chapters: prev.chapters.map(c => 
          batch.find(b => b.id === c.id) ? { ...c, status: 'drafting', progress: 50 } : c
        )
      }));
      
      // Translate all in parallel
      const results = await Promise.allSettled(
        batch.map(chapter => 
          translationService.translateChapter(
            chapter,
            project.targetLanguage,
            project.glossary
          )
        )
      );
      
      // Update state with results
      setProject(prev => ({
        ...prev,
        chapters: prev.chapters.map(c => {
          const batchIndex = batch.findIndex(b => b.id === c.id);
          if (batchIndex === -1) return c;
          
          const result = results[batchIndex];
          if (result.status === 'fulfilled') {
            return { ...c, status: 'complete', progress: 100, translatedText: result.value };
          } else {
            console.error(`Failed to translate ${c.id}`, result.reason);
            return { ...c, status: 'error', progress: 0 };
          }
        })
      }));
    }
  };

  const handleReviewChapter = (chapterId: string) => {
    const index = project.chapters.findIndex(c => c.id === chapterId);
    if (index !== -1) {
      setProject(prev => ({ ...prev, currentStep: 'editor' }));
    }
  };

  const updateChapterTranslation = (chapterId: string, newText: string) => {
    setProject(prev => ({
      ...prev,
      chapters: prev.chapters.map(c => c.id === chapterId ? { ...c, translatedText: newText } : c)
    }));
  };

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${darkMode ? 'bg-slate-950' : 'bg-gray-50'}`}>
      {/* Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Translation Studio</h1>
        </div>
        
        <div className="flex items-center gap-6">
          {project.fileName && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 dark:text-slate-400 font-medium">{project.fileName}</span>
              <div className="h-4 w-px bg-gray-300 dark:bg-slate-700"></div>
              <span className="text-sm px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-md font-semibold">
                To {project.targetLanguage}
              </span>
            </div>
          )}

          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
            title="Toggle Dark Mode"
          >
            {darkMode ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9h-1m15.364-6.364l-.707.707M6.343 17.657l-.707.707M16.05 16.05l.707.707M7.636 7.636l.707-.707M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-8 py-10">
        {project.currentStep === 'upload' && (
          <Landing onUpload={handleFileUpload} isProcessing={isProcessing} />
        )}

        {project.currentStep === 'glossary' && (
          <Workbench 
            glossary={project.glossary} 
            onApprove={handleApproveGlossary} 
            onCancel={() => setProject(p => ({ ...p, currentStep: 'upload' }))}
          />
        )}

        {project.currentStep === 'dashboard' && (
          <Dashboard 
            chapters={project.chapters} 
            onTranslateAll={startTranslation} 
            onReview={handleReviewChapter}
            isTranslating={project.chapters.some(c => c.status === 'drafting')}
          />
        )}

        {project.currentStep === 'editor' && (
          <Editor 
            chapters={project.chapters}
            onBack={() => setProject(p => ({ ...p, currentStep: 'dashboard' }))}
            onUpdate={updateChapterTranslation}
            targetLanguage={project.targetLanguage}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 px-8 py-3 text-xs text-gray-400 dark:text-slate-500 text-center">
        Powered by Gemini 3 • The Translation Studio &copy; 2024
      </footer>
    </div>
  );
};

export default App;
