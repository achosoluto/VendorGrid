
import React from 'react';
import { Chapter } from '../types';
import CacheStats from './CacheStats';

interface DashboardProps {
  chapters: Chapter[];
  onTranslateAll: () => void;
  onReview: (id: string) => void;
  isTranslating: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ chapters, onTranslateAll, onReview, isTranslating }) => {
  const completedCount = chapters.filter(c => c.status === 'complete').length;
  const progressPercent = chapters.length > 0 ? Math.round((completedCount / chapters.length) * 100) : 0;

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Translation Progress</h2>
          <p className="text-gray-500 dark:text-slate-400">The Polyglot agent is processing your document chunks.</p>
        </div>
        <button 
          onClick={onTranslateAll}
          disabled={isTranslating || completedCount === chapters.length}
          className={`px-8 py-3 rounded-xl font-bold shadow-lg transition-all flex items-center gap-2 ${
            isTranslating 
              ? 'bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-600 cursor-not-allowed' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {isTranslating && <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin"></div>}
          {completedCount === chapters.length ? 'Project Finished' : (isTranslating ? 'Translating...' : 'Resume Translation')}
        </button>
      </div>

      <div className="mb-8 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-gray-100 dark:border-slate-800 shadow-sm flex items-center gap-8">
        <div className="flex-1">
          <div className="flex justify-between text-sm font-bold text-gray-700 dark:text-slate-300 mb-2">
            <span>Overall Completion</span>
            <span>{progressPercent}%</span>
          </div>
          <div className="h-3 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-indigo-500 transition-all duration-1000 ease-out"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{chapters.length}</div>
            <div className="text-xs text-gray-400 dark:text-slate-500 uppercase font-bold tracking-wider">Total</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-500">{completedCount}</div>
            <div className="text-xs text-gray-400 dark:text-slate-500 uppercase font-bold tracking-wider">Done</div>
          </div>
        </div>
      </div>

      <div className="mb-10">
        <CacheStats />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {chapters.map((chapter) => (
          <div 
            key={chapter.id} 
            className={`p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 transition-all ${
              chapter.status === 'drafting' 
                ? 'border-indigo-300 dark:border-indigo-700 shadow-indigo-100 dark:shadow-indigo-900/10 shadow-xl scale-[1.02]' 
                : 'border-transparent dark:border-slate-800 shadow-sm'
            }`}
          >
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">{chapter.title}</h3>
              <StatusBadge status={chapter.status} />
            </div>
            
            <p className="text-sm text-gray-500 dark:text-slate-400 mb-6 line-clamp-3">
              {chapter.sourceText}
            </p>

            <div className="flex justify-between items-center mt-auto">
              <div className="flex-1 mr-4">
                 {chapter.status === 'drafting' && (
                    <div className="h-1 w-full bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-indigo-500 animate-pulse w-2/3"></div>
                    </div>
                 )}
              </div>
              <button 
                onClick={() => onReview(chapter.id)}
                disabled={chapter.status !== 'complete'}
                className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-colors ${
                  chapter.status === 'complete' 
                    ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 hover:bg-indigo-100 dark:hover:bg-indigo-900/50' 
                    : 'text-gray-300 dark:text-slate-700 bg-gray-50 dark:bg-slate-800 cursor-not-allowed'
                }`}
              >
                Review
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const StatusBadge: React.FC<{ status: Chapter['status'] }> = ({ status }) => {
  switch (status) {
    case 'complete':
      return <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded text-[10px] font-black uppercase">Complete</span>;
    case 'drafting':
      return <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded text-[10px] font-black uppercase">Drafting</span>;
    case 'queued':
      return <span className="px-2 py-0.5 bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-500 rounded text-[10px] font-black uppercase">Queued</span>;
    case 'error':
      return <span className="px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded text-[10px] font-black uppercase">Error</span>;
  }
};

export default Dashboard;
