# Technical Implementation Plan: Remember Last Browse Files Location

## Overview
This document outlines the technical approach for implementing a feature to remember the last location when clicking on the "Browse Files" button in the Translation Studio application.

## Problem Statement
The current implementation of the file browser doesn't remember the user's last selected directory, requiring users to navigate through the same directory structure repeatedly.

## Technical Constraints
- Browsers intentionally do not expose full file paths for security reasons
- The File API only provides file names, not directory information
- Direct implementation of remembering "the last location" is not technically feasible due to browser security restrictions

## Solution Approach
Due to browser security limitations, we'll implement an alternative solution that still delivers value:
1. Track recent file selections to provide quick access
2. Remember file types/extensions the user typically selects
3. Enhance the file browsing experience with additional UI elements

## Implementation Components

### 1. Custom Hook: useFileLocation
A React hook to manage file location state and recent file history.

```typescript
// hooks/useFileLocation.ts
import { useState, useEffect } from 'react';

interface FileLocationState {
  lastSelectedFile: string | null;
  recentFiles: string[];
}

const FILE_LOCATION_STORAGE_KEY = 'translation-studio-file-location';

export function useFileLocation() {
  const [locationState, setLocationState] = useState<FileLocationState>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(FILE_LOCATION_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    }
    return {
      lastSelectedFile: null,
      recentFiles: [],
    };
  });

  useEffect(() => {
    localStorage.setItem(FILE_LOCATION_STORAGE_KEY, JSON.stringify(locationState));
  }, [locationState]);

  const updateLocation = (file: File) => {
    const fileName = file.name;
    
    setLocationState(prev => {
      // Add to recent files (limit to 5 most recent)
      const updatedRecent = [fileName, ...prev.recentFiles.filter(f => f !== fileName)].slice(0, 5);
      
      return {
        ...prev,
        lastSelectedFile: fileName,
        recentFiles: updatedRecent,
      };
    });
  };

  const resetLocation = () => {
    setLocationState({
      lastSelectedFile: null,
      recentFiles: [],
    });
  };

  return {
    ...locationState,
    updateLocation,
    resetLocation,
  };
}
```

### 2. File History Component
A UI component to display recent files and provide quick access.

```typescript
// components/FileHistory.tsx
import React from 'react';
import { useFileLocation } from '../hooks/useFileLocation';

interface FileHistoryProps {
  onSelectFile: (fileName: string) => void;
}

const FileHistory: React.FC<FileHistoryProps> = ({ onSelectFile }) => {
  const { recentFiles } = useFileLocation();

  if (recentFiles.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 p-4 bg-gray-50 dark:bg-slate-800 rounded-lg">
      <h3 className="text-sm font-semibold text-gray-700 dark:text-slate-300 mb-2">Recent Files</h3>
      <ul className="space-y-1">
        {recentFiles.map((fileName, index) => (
          <li 
            key={index} 
            className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            onClick={() => onSelectFile(fileName)}
          >
            {fileName}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FileHistory;
```

### 3. Landing Component Integration
Update the existing Landing component to use the new hook and display the file history.

```typescript
// In components/Landing.tsx
import { useFileLocation } from '../hooks/useFileLocation';
import FileHistory from './FileHistory';

// In the component:
const { updateLocation } = useFileLocation();

const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    updateLocation(file); // Update the location state
    readFile(file);
  }
};

// In the JSX, add the FileHistory component:
<FileHistory onSelectFile={(fileName) => console.log("Selected recent file:", fileName)} />
```

## Error Handling and Fallbacks
- If localStorage is unavailable, the feature gracefully degrades to default behavior
- Try-catch blocks around storage operations
- Clear error messages for users if needed
- Graceful degradation when browser doesn't support certain features

## Testing Strategy
1. **Unit Tests**:
   - Test the useFileLocation hook functionality
   - Test localStorage operations
   - Test the FileHistory component rendering

2. **Integration Tests**:
   - Test the integration between components
   - Verify the file selection flow works with the new functionality

3. **End-to-End Tests**:
   - Verify the feature works across different browsers
   - Test that recent files are properly stored and retrieved
   - Test error handling scenarios

## Implementation Steps
1. Create the useFileLocation hook
2. Create the FileHistory component
3. Update the Landing component to use the new functionality
4. Add unit tests for new components
5. Perform integration testing
6. Update documentation

## Success Criteria
- Users can access recently selected files more easily
- The feature works across browser sessions
- No performance degradation in the application
- The solution gracefully handles browser security restrictions