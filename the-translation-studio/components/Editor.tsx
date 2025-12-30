
import React, { useState, useEffect } from 'react';
import { Chapter, GlossaryItem } from '../types';
import { getTranslationService } from '../services/geminiService';

interface EditorProps {
  chapters: Chapter[];
  activeChapterIndex?: number;
  onBack: () => void;
  onUpdate: (id: string, text: string) => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onUpdateGlossary?: (items: GlossaryItem[]) => void;
  onUpdateActiveChapterIndex?: (index: number) => void;
  targetLanguage: string;
  glossary?: GlossaryItem[];
  lastSavedAt?: number | null;
}

const Editor: React.FC<EditorProps> = ({ 
  chapters, 
  activeChapterIndex: initialActiveChapterIndex = 0,
  onBack, 
  onUpdate, 
  onUpdateNotes, 
  onUpdateGlossary,
  onUpdateActiveChapterIndex,
  targetLanguage, 
  glossary = [], 
  lastSavedAt 
}) => {
  const [activeChapterIndex, setActiveChapterIndex] = useState(initialActiveChapterIndex);
  const [feedback, setFeedback] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [showWorkbench, setShowWorkbench] = useState(false);
  const [notesExpanded, setNotesExpanded] = useState(false);

  const activeChapter = chapters[activeChapterIndex];

  // Update local state if prop changes (e.g. when entering from Dashboard)
  useEffect(() => {
    setActiveChapterIndex(initialActiveChapterIndex);
  }, [initialActiveChapterIndex]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }
      if (event.key === 'ArrowLeft' && activeChapterIndex > 0) {
        handleChapterChange(activeChapterIndex - 1);
      } else if (event.key === 'ArrowRight' && activeChapterIndex < chapters.length - 1 && chapters[activeChapterIndex + 1].status === 'complete') {
        handleChapterChange(activeChapterIndex + 1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeChapterIndex, chapters]);

  const handleChapterChange = (index: number) => {
    setActiveChapterIndex(index);
    if (onUpdateActiveChapterIndex) {
      onUpdateActiveChapterIndex(index);
    }
  };

  const handleRegenerate = async () => {
    if (!feedback.trim()) return;
    setIsRegenerating(true);
    try {
      const service = getTranslationService();
      const improved = await service.regenerateSelection(
        activeChapter.sourceText,
        activeChapter.translatedText,
        feedback,
        targetLanguage
      );
      onUpdate(activeChapter.id, improved);
      setFeedback('');
    } catch (error) {
      console.error("Regeneration failed", error);
    } finally {
      setIsRegenerating(false);
    }
  };

  const toggleApproval = (id: string) => {
    if (onUpdateGlossary) {
      onUpdateGlossary(glossary.map(item => 
        item.id === id ? { ...item, approved: !item.approved } : item
      ));
    }
  };

  const updateTarget = (id: string, newVal: string) => {
    if (onUpdateGlossary) {
      onUpdateGlossary(glossary.map(item => 
        item.id === id ? { ...item, target: newVal } : item
      ));
    }
  };

  const approveAll = () => {
    if (onUpdateGlossary) {
      onUpdateGlossary(glossary.map(item => ({ ...item, approved: true })));
    }
  };

  const handleSaveTranslation = async () => {
    if (!activeChapter || !activeChapter.translatedText) {
      console.warn('No active chapter or translated text to save.');
      return;
    }

    try {
      const fileName = `${activeChapter.title.replace(/\s+/g, '_')}_translated.md`;
      const fileContent = activeChapter.translatedText;
      const blob = new Blob([fileContent], { type: 'text/markdown;charset=utf-8' });

      if ('showSaveFilePicker' in window) {
        const fileHandle = await (window as any).showSaveFilePicker({
          suggestedName: fileName,
          types: [{
            description: 'Markdown File',
            accept: { 'text/markdown': ['.md'] },
          }, {
            description: 'Text File',
            accept: { 'text/plain': ['.txt'] },
          }],
        });
        const writableStream = await fileHandle.createWritable();
        await writableStream.write(blob);
        await writableStream.close();
        console.log('Translation saved successfully!');
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        console.log('Translation downloaded successfully (using fallback)!');
      }
    } catch (error) {
      console.error('Failed to save translation:', error);
      alert('Failed to save translation. Please check console for details.');
    }
  };

  return (
    <div className="flex h-[calc(100vh-140px)] animate-fade-in gap-6">
      {/* Main Editor Content */}
      <div className="flex-1 flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <button onClick={onBack} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full text-gray-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white transition-colors">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Editor's Desk</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleChapterChange(activeChapterIndex - 1)}
                disabled={activeChapterIndex === 0}
                className={`p-2 rounded-full transition-colors ${
                  activeChapterIndex === 0
                    ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed'
                    : 'text-gray-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </button>
              <span className="text-sm text-gray-400 dark:text-slate-500 font-medium">Section</span>
              <select
                className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg px-3 py-1 font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={activeChapterIndex}
                onChange={(e) => handleChapterChange(Number(e.target.value))}
              >
                {chapters.map((c, i) => (
                  <option key={c.id} value={i} disabled={c.status !== 'complete'}>
                    {c.title} {c.status !== 'complete' ? '(Pending)' : ''}
                  </option>
                ))}
              </select>
              <button
                onClick={() => handleChapterChange(activeChapterIndex + 1)}
                disabled={activeChapterIndex === chapters.length - 1 || chapters[activeChapterIndex + 1]?.status !== 'complete'}
                className={`p-2 rounded-full transition-colors ${
                  activeChapterIndex === chapters.length - 1 || chapters[activeChapterIndex + 1]?.status !== 'complete'
                    ? 'text-gray-300 dark:text-slate-600 cursor-not-allowed'
                    : 'text-gray-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-800'
                }`}
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
            <button 
              onClick={() => setShowWorkbench(!showWorkbench)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                showWorkbench 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
              <span className="font-medium">Workbench</span>
            </button>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-2 gap-px bg-gray-200 dark:bg-slate-800 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          {/* Source Side */}
          <div className="bg-gray-50 dark:bg-slate-900/50 flex flex-col">
            <div className="px-6 py-3 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 text-xs font-black uppercase text-gray-400 dark:text-slate-500 tracking-tighter">
              Original Source (EN)
            </div>
            <div className="p-10 overflow-y-auto text-lg leading-relaxed text-gray-800 dark:text-slate-300 font-serif">
              {activeChapter.sourceText}
            </div>
          </div>

          {/* Translation Side */}
          <div className="bg-white dark:bg-slate-900 flex flex-col">
            <div className="px-6 py-3 bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 text-xs font-black uppercase text-indigo-500 dark:text-indigo-400 tracking-tighter">
              Drafted Translation ({targetLanguage})
            </div>
            <textarea
              className="flex-1 p-10 overflow-y-auto text-lg leading-relaxed text-gray-900 dark:text-white font-serif focus:outline-none resize-none border-none bg-transparent"
              value={activeChapter.translatedText}
              onChange={(e) => onUpdate(activeChapter.id, e.target.value)}
            />
            
            {/* Notes Section */}
            <div className="border-t border-gray-200 dark:border-slate-800">
              <button
                onClick={() => setNotesExpanded(!notesExpanded)}
                className="w-full px-6 py-2 flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
              >
                <svg className={`w-4 h-4 transition-transform ${notesExpanded ? 'rotate-90' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
                <span>Notes</span>
                {activeChapter.notes && <span className="text-indigo-500 dark:text-indigo-400">•</span>}
              </button>
              {notesExpanded && (
                <div className="px-6 pb-4">
                  <textarea
                    className="w-full min-h-[80px] p-3 text-sm text-gray-700 dark:text-slate-300 bg-gray-50 dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 placeholder-gray-400 dark:placeholder-slate-500"
                    placeholder="Add notes about your translation decisions..."
                    value={activeChapter.notes}
                    onChange={(e) => onUpdateNotes(activeChapter.id, e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Floating Polish Bar */}
        <div className="mt-6 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-indigo-100 dark:border-slate-800 shadow-xl flex items-center gap-4">
          <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400">
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
             </svg>
          </div>
          <input 
            type="text" 
            placeholder="Ask the editor agent to polish this section (e.g. 'Make it more formal')"
            className="flex-1 bg-transparent border-none focus:ring-0 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRegenerate()}
          />
          {lastSavedAt && (
            <div className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 opacity-75">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Saved at {new Date(lastSavedAt).toLocaleTimeString()}</span>
            </div>
          )}
          <button
            onClick={handleSaveTranslation}
            className="px-6 py-2 rounded-xl font-bold transition-all bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Save Translation
          </button>
          <button 
            onClick={handleRegenerate}
            disabled={!feedback.trim() || isRegenerating}
            className={`px-6 py-2 rounded-xl font-bold transition-all ${
              isRegenerating 
                ? 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-600' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {isRegenerating ? 'Regenerating...' : 'Polish Selection'}
          </button>
        </div>
      </div>

      {/* Workbench Sidebar */}
      {showWorkbench && (
        <div className="w-96 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 shadow-sm flex flex-col animate-fade-in">
          <div className="p-5 border-b border-gray-200 dark:border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-bold text-gray-900 dark:text-white">Terminologist's Workbench</h3>
              <button 
                onClick={() => setShowWorkbench(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg text-gray-400 dark:text-slate-500"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <p className="text-xs text-gray-500 dark:text-slate-400">Review and manage glossary terms for consistent translation.</p>
          </div>

          <div className="flex-1 overflow-y-auto">
            {glossary.length === 0 ? (
              <div className="p-8 text-center text-gray-500 dark:text-slate-400">
                <svg className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <p className="text-sm">No glossary terms available</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-slate-800">
                {glossary.map((item) => (
                  <div key={item.id} className="p-4 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                    <div className="flex items-start gap-3">
                      <input 
                        type="checkbox" 
                        checked={item.approved} 
                        onChange={() => toggleApproval(item.id)}
                        className="mt-1 w-4 h-4 text-indigo-600 dark:text-indigo-500 rounded border-gray-300 dark:border-slate-700 dark:bg-slate-800 focus:ring-indigo-500 cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-sm text-gray-900 dark:text-slate-200">{item.source}</span>
                          <span className="px-2 py-0.5 bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 text-xs rounded-full">
                            {item.frequency}
                          </span>
                        </div>
                        <input 
                          type="text" 
                          value={item.target}
                          onChange={(e) => updateTarget(item.id, e.target.value)}
                          className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 px-3 py-1.5 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 dark:text-slate-100"
                        />
                        <p className="mt-1 text-xs text-gray-500 dark:text-slate-400 truncate">"{item.context}"</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 border-t border-gray-200 dark:border-slate-800">
            <button 
              onClick={approveAll}
              className="w-full px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
            >
              Approve All Terms
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Editor;
