import React, { useState, useRef } from 'react';
import { useFileReader } from '../hooks/useFileReader';

interface LandingProps {
  onUpload: (fileName: string, content: string, targetLanguage: string) => void;
  isProcessing: boolean;
}

const Landing: React.FC<LandingProps> = ({ onUpload, isProcessing }) => {
  const [targetLang, setTargetLang] = useState('Korean');
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { readFile, isReading, error } = useFileReader({
    onLoad: (content, file) => {
      onUpload(file.name, content, targetLang);
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      readFile(file);
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      readFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  return (
    <div className="max-w-3xl mx-auto mt-12 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">
          Supervise your AI translation.
        </h2>
        <p className="text-lg text-gray-600 dark:text-slate-400">
          Upload a document and let our agents handle the terminology and drafting while you focus on the style.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-100 dark:border-slate-800 overflow-hidden">
        <div className="p-8 border-b border-gray-100 dark:border-slate-800">
          <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-3 uppercase tracking-wider">
            Target Language
          </label>
          <div className="grid grid-cols-3 gap-3">
            {['Korean', 'Spanish', 'Japanese', 'German', 'French', 'Portuguese'].map(lang => (
              <button
                key={lang}
                onClick={() => setTargetLang(lang)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  targetLang === lang
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-gray-50 dark:bg-slate-800 text-gray-600 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`p-12 transition-all duration-300 ${
            dragActive
              ? 'bg-indigo-50 dark:bg-indigo-900/10 border-2 border-dashed border-indigo-400'
              : 'bg-white dark:bg-slate-900'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isProcessing || isReading ? (
            <div className="flex flex-col items-center py-8">
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-indigo-600 dark:text-indigo-400 font-medium">
                {isReading ? 'Reading file...' : 'Scanning text for terminology...'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-gray-100 dark:bg-slate-800 text-gray-400 dark:text-slate-600 rounded-full flex items-center justify-center mb-6">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <p className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Drag and drop your text file</p>
              <p className="text-gray-500 dark:text-slate-400 mb-8">Currently supports .txt and .md files</p>

              <label className="cursor-pointer bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 hover:border-indigo-600 dark:hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 px-6 py-2.5 rounded-lg font-semibold transition-colors shadow-sm text-gray-700 dark:text-slate-300">
                Browse Files
                <input 
                  ref={fileInputRef}
                  type="file" 
                  className="sr-only" 
                  accept=".txt,.md" 
                  onChange={handleFileChange} 
                />
              </label>
              
              {error && (
                <p className="mt-4 text-red-500 text-sm font-medium">
                  Error: {error.message}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Landing;
