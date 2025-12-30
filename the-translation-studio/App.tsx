import React, { useState, useEffect } from 'react';
import { Chapter, GlossaryItem } from './types';
import { getTranslationService } from './services/geminiService';
import useProjectState from './hooks/useProjectState';

// View Components
import Landing from './components/Landing';
import Workbench from './components/Workbench';
import Dashboard from './components/Dashboard';
import Editor from './components/Editor';
import SettingsModal from './components/SettingsModal';

const App: React.FC = () => {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' ||
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [restoringSession, setRestoringSession] = useState(false);

  // Use the project state hook
  const {
    currentProject,
    lastSavedAt,
    loadProject,
    saveProject,
    createProject,
    updateProject,
    getMostRecentProject,
    hasSavedProjects,
  } = useProjectState();

  // Theme effect
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Session restoration on mount
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const hasProjects = await hasSavedProjects();
        if (hasProjects) {
          setRestoringSession(true);
          const mostRecent = await getMostRecentProject();
          if (mostRecent) {
            console.log('[App] Restoring session for project:', mostRecent.id);
            await loadProject(mostRecent.id);
          }
          setRestoringSession(false);
        }
      } catch (error) {
        console.error('[App] Failed to restore session:', error);
        setRestoringSession(false);
      }
    };

    restoreSession();
  }, [hasSavedProjects, getMostRecentProject, loadProject]);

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
        notes: '',
        status: 'queued',
        progress: 0,
        lastModified: Date.now()
      }));

      // Create new project in IndexedDB without initial glossary scan
      const newProject = await createProject(fileName, targetLanguage, chapters);
      updateProject({ glossary: [], currentStep: 'glossary' });

      console.log('[App] Created new project:', newProject.id);
    } catch (error) {
      console.error("Upload failed", error);
      alert("Failed to process file. Please check your API key and try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const [isScanning, setIsScanning] = useState(false);

  const handleScan = async () => {
    if (!currentProject) return;

    setIsScanning(true);
    try {
      const fullContent = currentProject.chapters.map(c => c.sourceText).join('\n\n');
      const service = getTranslationService();
      const glossary = await service.extractGlossary(fullContent, currentProject.targetLanguage);

      updateProject({ glossary });
      await saveProject();
    } catch (error) {
      console.error("Scanning failed", error);
      alert("Failed to scan for terminology. Please check your API key.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleApproveGlossary = async (updatedGlossary: GlossaryItem[]) => {
    updateProject({
      glossary: updatedGlossary,
      currentStep: 'dashboard'
    });
    setTimeout(() => saveProject(), 0);
  };

  const BATCH_SIZE = 3;

  const startTranslation = async () => {
    if (!currentProject) return;

    updateProject({ currentStep: 'dashboard' });

    const incompleteChapters = currentProject.chapters.filter(c => c.status !== 'complete');

    // Process in batches for parallel translation
    for (let i = 0; i < incompleteChapters.length; i += BATCH_SIZE) {
      const batch = incompleteChapters.slice(i, i + BATCH_SIZE);

      // Mark all in batch as drafting
      updateProject({
        chapters: currentProject.chapters.map(c =>
          batch.find(b => b.id === c.id) ? { ...c, status: 'drafting' as const, progress: 50 } : c
        )
      });

      const service = getTranslationService();
      const results = await Promise.allSettled(
        batch.map(chapter =>
          service.translateChapter(
            chapter,
            currentProject.targetLanguage,
            currentProject.glossary
          )
        )
      );

      // Update state with results
      const updatedChapters: Chapter[] = currentProject.chapters.map(c => {
        const batchIndex = batch.findIndex(b => b.id === c.id);
        if (batchIndex === -1) return c;

        const result = results[batchIndex];
        if (result.status === 'fulfilled') {
          return { ...c, status: 'complete' as const, progress: 100, translatedText: result.value, lastModified: Date.now() };
        } else {
          console.error(`Failed to translate ${c.id}`, result.reason);
          return { ...c, status: 'error' as const, progress: 0, lastModified: Date.now() };
        }
      });

      updateProject({ chapters: updatedChapters });

      // Auto-save after each batch
      await saveProject();
    }
  };

  const handleReviewChapter = (chapterId: string) => {
    if (!currentProject) return;
    const index = currentProject.chapters.findIndex(c => c.id === chapterId);
    if (index !== -1) {
      updateProject({
        currentStep: 'editor',
        activeChapterIndex: index
      });
    }
  };

  const updateChapterTranslation = (chapterId: string, newText: string) => {
    if (!currentProject) return;
    updateProject({
      chapters: currentProject.chapters.map(c =>
        c.id === chapterId ? { ...c, translatedText: newText, lastModified: Date.now() } : c
      )
    });
  };

  const updateChapterNotes = (chapterId: string, notes: string) => {
    if (!currentProject) return;
    updateProject({
      chapters: currentProject.chapters.map(c =>
        c.id === chapterId ? { ...c, notes, lastModified: Date.now() } : c
      )
    });
  };

  // Loading overlay for session restoration
  if (restoringSession) {
    return (
      <div className={`min-h-screen flex flex-col items-center justify-center ${darkMode ? 'bg-slate-950' : 'bg-gray-50'}`}>
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-slate-400">Restoring your session...</p>
        </div>
      </div>
    );
  }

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
          {currentProject?.fileName && (
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 dark:text-slate-400 font-medium">{currentProject.fileName}</span>
              <div className="h-4 w-px bg-gray-300 dark:bg-slate-700"></div>
              <span className="text-sm px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-md font-semibold">
                To {currentProject.targetLanguage}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
              title="Settings"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
              title="Toggle Dark Mode"
            >
              {darkMode ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9h-1m15.364-6.364l-.707.707M6.343 17.657l-.707.707M16.05 16.05l.707.707M7.636 7.636l.707-.707M15 12a3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-8 py-10">
        {(!currentProject || currentProject.currentStep === 'upload') && (
          <Landing onUpload={handleFileUpload} isProcessing={isProcessing} />
        )}

        {currentProject?.currentStep === 'glossary' && (
          <Workbench
            glossary={currentProject.glossary}
            onApprove={handleApproveGlossary}
            onCancel={() => updateProject({ currentStep: 'upload' })}
            onScan={handleScan}
            isScanning={isScanning}
          />
        )}

        {currentProject?.currentStep === 'dashboard' && (
          <Dashboard
            chapters={currentProject.chapters}
            onTranslateAll={startTranslation}
            onReview={handleReviewChapter}
            isTranslating={currentProject.chapters.some(c => c.status === 'drafting')}
          />
        )}

        {currentProject?.currentStep === 'editor' && (
          <Editor
            chapters={currentProject.chapters}
            activeChapterIndex={currentProject.activeChapterIndex}
            onBack={() => updateProject({ currentStep: 'dashboard' })}
            onUpdate={updateChapterTranslation}
            onUpdateNotes={updateChapterNotes}
            onUpdateGlossary={(glossary) => updateProject({ glossary })}
            onUpdateActiveChapterIndex={(index) => updateProject({ activeChapterIndex: index })}
            targetLanguage={currentProject.targetLanguage}
            glossary={currentProject.glossary}
            lastSavedAt={lastSavedAt}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-900 border-t border-gray-200 dark:border-slate-800 px-8 py-3 text-xs text-gray-400 dark:text-slate-500 text-center">
        Powered by Gemini 3 • The Translation Studio &copy; 2024
      </footer>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
};

export default App;
