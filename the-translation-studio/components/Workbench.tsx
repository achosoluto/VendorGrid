
import React, { useState } from 'react';
import { GlossaryItem } from '../types';

interface WorkbenchProps {
  glossary: GlossaryItem[];
  onApprove: (updatedGlossary: GlossaryItem[]) => void;
  onCancel: () => void;
}

const Workbench: React.FC<WorkbenchProps> = ({ glossary, onApprove, onCancel }) => {
  const [items, setItems] = useState<GlossaryItem[]>(glossary);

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

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Terminologist's Workbench</h2>
          <p className="text-gray-600 dark:text-slate-400">The agent has identified key terms. Review and approve them for consistent translation.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={approveAll}
            className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
          >
            Approve All
          </button>
          <button onClick={onCancel} className="px-5 py-2 text-gray-600 dark:text-slate-400 font-medium hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg">Cancel</button>
          <button 
            onClick={() => onApprove(items)} 
            className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-lg shadow-lg hover:bg-indigo-700 transition-colors"
          >
            Approve Glossary & Start
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-800 overflow-hidden">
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
      </div>
    </div>
  );
};

export default Workbench;
