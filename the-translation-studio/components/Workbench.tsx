
import React, { useState } from 'react';
import { GlossaryItem } from '../types';

interface WorkbenchProps {
  glossary: GlossaryItem[];
  onApprove: (updatedGlossary: GlossaryItem[]) => void;
  onCancel: () => void;
  onScan: () => void;
  isScanning: boolean;
}

const Workbench: React.FC<WorkbenchProps> = ({ glossary, onApprove, onCancel, onScan, isScanning }) => {
  const [items, setItems] = useState<GlossaryItem[]>(glossary);

  // Sync state when props change (e.g., after a scan)
  React.useEffect(() => {
    setItems(glossary);
  }, [glossary]);

  const toggleApproval = (id: string) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, approved: !item.approved } : item
    ));
  };

  const toggleAllApproval = () => {
    const allApproved = items.every(item => item.approved);
    setItems(prev => prev.map(item => ({ ...item, approved: !allApproved })));
  };

  const approveAll = () => {
    setItems(prev => prev.map(item => ({ ...item, approved: true })));
  };

  const updateTarget = (id: string, newVal: string) => {
    setItems(prev => prev.map(item =>
      item.id === id ? { ...item, target: newVal } : item
    ));
  };

  const isEmpty = items.length === 0;

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Terminologist's Workbench</h2>
          <p className="text-gray-600 dark:text-slate-400">
            {isEmpty
              ? "Scan the source text to identify key terms for consistent translation."
              : "The agent has identified key terms. Review and approve them for consistent translation."}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onScan}
            disabled={isScanning}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${isScanning
                ? "bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-slate-800 dark:text-slate-500"
                : "bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 dark:hover:bg-indigo-900/30"
              }`}
          >
            {isScanning ? (
              <>
                <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                Scanning...
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                Scan for Terms
              </>
            )}
          </button>

          {!isEmpty && (
            <button
              onClick={approveAll}
              disabled={isScanning}
              className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
            >
              Approve All
            </button>
          )}

          <button
            onClick={() => onApprove([])}
            disabled={isScanning}
            className="px-4 py-2 text-sm font-medium text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            Skip Step
          </button>

          <button onClick={onCancel} className="px-5 py-2 text-gray-600 dark:text-slate-400 font-medium hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg">Cancel</button>

          <button
            onClick={() => onApprove(items)}
            disabled={isScanning || isEmpty}
            className={`px-6 py-2 font-bold rounded-lg shadow-lg transition-colors ${isScanning || isEmpty
                ? "bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-slate-800 dark:text-slate-600"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
              }`}
          >
            Approve Glossary & Start
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden">
        {isEmpty ? (
          <div className="py-20 text-center">
            <div className="w-16 h-16 bg-gray-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-gray-400 dark:text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">No terms identified yet</h3>
            <p className="text-gray-500 dark:text-slate-400 max-w-sm mx-auto">
              Click the "Scan for Terms" button above to let the Terminologist agent analyze your text.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 dark:bg-slate-800 text-gray-500 dark:text-slate-400 uppercase text-xs font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4 w-12 text-center">Approve</th>
                <th className="px-6 py-4">Source Term</th>
                <th className="px-6 py-4">Target Suggestion</th>
                <th className="px-6 py-4">Context</th>
                <th className="px-6 py-4 text-center">Freq</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-colors group">
                  <td className="px-6 py-4 text-center">
                    <input
                      type="checkbox"
                      checked={item.approved}
                      onChange={() => toggleApproval(item.id)}
                      className="w-5 h-5 text-indigo-600 dark:text-indigo-500 rounded border-gray-300 dark:border-slate-700 dark:bg-slate-800 focus:ring-indigo-500 cursor-pointer"
                    />
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-900 dark:text-slate-200">{item.source}</td>
                  <td className="px-6 py-4">
                    <input
                      type="text"
                      value={item.target}
                      onChange={(e) => updateTarget(item.id, e.target.value)}
                      className="w-full max-w-md bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 group-hover:border-indigo-300 dark:group-hover:border-indigo-700 px-3 py-1.5 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-800 dark:text-slate-100"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-500 dark:text-slate-400 block max-w-xs truncate" title={item.context}>
                      &ldquo;{item.context}&rdquo;
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-2.5 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 text-xs font-bold rounded-full">
                      {item.frequency}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Workbench;
