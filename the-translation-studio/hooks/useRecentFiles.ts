import { useState, useEffect } from 'react';

// Define the type for our recent file entry
interface RecentFileEntry {
  name: string;
  lastAccessed: number;
  // We store only the file name and last accessed time in localStorage
  // The actual file handle needs to be re-requested when needed
}

const RECENT_FILES_STORAGE_KEY = 'translation-studio-recent-files';

export function useRecentFiles() {
  const [recentFiles, setRecentFiles] = useState<RecentFileEntry[]>(() => {
    if (typeof window !== 'undefined') {
      // Attempt to load from storage
      const saved = localStorage.getItem(RECENT_FILES_STORAGE_KEY);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          return parsed;
        } catch (e) {
          console.error('Error parsing recent files from storage:', e);
          return [];
        }
      }
    }
    return [];
  });

  // Function to add a file to recent files
  const addRecentFile = async (fileName: string) => {
    try {
      // Check if the file is already in the list
      const existingIndex = recentFiles.findIndex(
        file => file.name === fileName
      );

      let updatedFiles: RecentFileEntry[];

      if (existingIndex !== -1) {
        // If it exists, update the last accessed time
        updatedFiles = [...recentFiles];
        updatedFiles[existingIndex] = {
          ...updatedFiles[existingIndex],
          lastAccessed: Date.now(),
        };
      } else {
        // If it doesn't exist, add it to the beginning
        const newEntry: RecentFileEntry = {
          name: fileName,
          lastAccessed: Date.now(),
        };

        updatedFiles = [newEntry, ...recentFiles];
      }

      // Keep only the 5 most recent files
      updatedFiles = updatedFiles.slice(0, 5);

      setRecentFiles(updatedFiles);
      await saveRecentFilesToStorage(updatedFiles);
    } catch (error) {
      console.error('Error adding recent file:', error);
      // Re-throw the error so the calling component can handle it
      throw error;
    }
  };

  // Function to add a file handle to recent files
  const addRecentFileHandle = async (handle: FileSystemFileHandle) => {
    return addRecentFile(handle.name);
  };

  // Function to remove a file from recent files
  const removeRecentFile = async (fileName: string) => {
    try {
      const updatedFiles = recentFiles.filter(file => file.name !== fileName);
      setRecentFiles(updatedFiles);
      await saveRecentFilesToStorage(updatedFiles);
    } catch (error) {
      console.error('Error removing recent file:', error);
      throw error;
    }
  };

  // Function to clear all recent files
  const clearRecentFiles = async () => {
    try {
      setRecentFiles([]);
      localStorage.removeItem(RECENT_FILES_STORAGE_KEY);
    } catch (error) {
      console.error('Error clearing recent files:', error);
      throw error;
    }
  };

  // Function to get file content using the File System Access API
  const getFileContentWithHandle = async (fileName: string): Promise<{ content: string | null, error?: string }> => {
    try {
      // Check if File System Access API is supported
      if (!('showOpenFilePicker' in window)) {
        console.error('File System Access API not supported');
        return { content: null, error: 'File System Access API not supported' };
      }

      // Use showOpenFilePicker to get the file handle
      const handles = await window.showOpenFilePicker({
        multiple: false,
        types: [{
          description: 'Text files',
          accept: { 'text/plain': ['.txt', '.md', '.csv', '.json', '.xml'] }
        }]
      });

      const handle = handles[0];
      if (handle.name === fileName) {
        const file = await handle.getFile();
        const content = await file.text();
        // Update the last accessed time for this file
        try {
          await addRecentFile(fileName);
        } catch (error) {
          console.error('Error updating recent file access time:', error);
          // Continue even if we can't update the recent file list
        }
        return { content };
      }

      return { content: null, error: `File ${fileName} not found in selected handle` };
    } catch (error: any) {
      console.error(`Error accessing file ${fileName}:`, error);
      // Handle specific errors from the File System Access API
      if (error.name === 'AbortError') {
        return { content: null, error: 'User cancelled file selection' };
      } else if (error.name === 'SecurityError') {
        return { content: null, error: 'Security error accessing file' };
      } else {
        return { content: null, error: error.message || `Error accessing file ${fileName}` };
      }
    }
  };

  // Function to save recent files to localStorage
  const saveRecentFilesToStorage = async (files: RecentFileEntry[]) => {
    try {
      localStorage.setItem(
        RECENT_FILES_STORAGE_KEY,
        JSON.stringify(files)
      );
    } catch (error) {
      console.error('Error saving recent files to storage:', error);
      // Re-throw the error so the calling function can handle it
      throw error;
    }
  };

  // Function to check if File System Access API is supported
  const isFileSystemAccessSupported = () => {
    return 'showOpenFilePicker' in window;
  };

  return {
    recentFiles,
    addRecentFile,
    addRecentFileHandle,
    removeRecentFile,
    clearRecentFiles,
    getFileContentWithHandle,
    isFileSystemAccessSupported,
  };
}
