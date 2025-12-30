import { useState, useCallback, useRef, useEffect } from 'react';

interface UseFileReaderOptions {
  onLoad?: (content: string, file: File) => void;
}

export function useFileReader(options: UseFileReaderOptions = {}) {
  const [isReading, setIsReading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  const readFile = useCallback((file: File) => {
    setIsReading(true);
    setError(null);

    const reader = new FileReader();
    
    reader.onload = (event) => {
      const content = event.target?.result as string;
      optionsRef.current.onLoad?.(content, file);
      setIsReading(false);
    };

    reader.onerror = () => {
      setError(new Error('Failed to read file'));
      setIsReading(false);
    };

    reader.readAsText(file);
  }, []);

  return { readFile, isReading, error };
}
