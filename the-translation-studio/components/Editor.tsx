
import React, { useState } from 'react';
import { Chapter } from '../types';
import { translationService } from '../services/geminiService';

interface EditorProps {
  chapters: Chapter[];
  onBack: () => void;
  onUpdate: (id: string, text: string) => void;
  targetLanguage: string;
}

const Editor: React.FC<EditorProps> = ({ chapters, onBack, onUpdate, targetLanguage }) => {
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);

  const activeChapter = chapters[activeChapterIndex];

  const handleRegenerate = async () => {
    if (!feedback.trim()) return;
    setIsRegenerating(true);
    try {
      const improved = await translationService.regenerateSelection(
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

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full text-gray-400 dark:text-slate-500 hover:text-gray-900 dark:hover:text-white transition-colors">
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Editor's Desk</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-400 dark:text-slate-500 font-medium">Section</span>
          <select 
            className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg px-3 py-1 font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={activeChapterIndex}
            onChange={(e) => setActiveChapterIndex(Number(e.target.value))}
          >
            {chapters.map((c, i) => (
              <option key={c.id} value={i} disabled={c.status !== 'complete'}>
                {c.title} {c.status !== 'complete' ? '(Pending)' : ''}
              </option>
            ))}
          </select>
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
  );
};

export default Editor;
