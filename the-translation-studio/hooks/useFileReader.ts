import { useState, useCallback } from 'react';

interface UseFileReaderOptions {
  onLoad?: (content: string, file: File) => void;
}

export function useFileReader(options: UseFileReaderOptions = {}) {
  const [isReading, setIsReading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const readFile = useCallback((file: File) => {
    setIsReading(true);
    setError(null);

    const reader = new FileReader();
    
    reader.onload = (event) => {
      const content = event.target?.result as string;
      options.onLoad?.(content, file);
      setIsReading(false);
    };

    reader.onerror = () => {
      setError(new Error('Failed to read file'));
      setIsReading(false);
    };

    reader.readAsText(file);
  }, [options]);

  return { readFile, isReading, error };
}
