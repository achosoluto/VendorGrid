import React from 'react';
import { useRecentFiles } from '../hooks/useRecentFiles';

interface FileHistoryProps {
  onSelectFile: (fileName: string) => void;
}

const FileHistory: React.FC<FileHistoryProps> = ({ onSelectFile }) => {
  const { recentFiles } = useRecentFiles();

  if (recentFiles.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
      <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">Recent Files</h3>
      <ul className="space-y-1">
        {recentFiles.map((fileEntry, index) => (
          <li
            key={index}
            className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer flex justify-between items-center"
            onClick={() => onSelectFile(fileEntry.name)}
            title={`Last accessed: ${new Date(fileEntry.lastAccessed).toLocaleString()}`}
          >
            <span>{fileEntry.name}</span>
            <span className="text-xs text-gray-500 dark:text-slate-500 ml-2">
              {new Date(fileEntry.lastAccessed).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FileHistory;
