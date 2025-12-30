import { useState, useEffect } from 'react';

const GEMINI_API_KEY_STORAGE_KEY = 'translation-studio-gemini-api-key';

export function useGeminiApiKey() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load API key from localStorage on mount
  useEffect(() => {
    const loadApiKey = async () => {
      try {
        setIsLoading(true);
        const storedKey = localStorage.getItem(GEMINI_API_KEY_STORAGE_KEY);
        if (storedKey) {
          setApiKey(storedKey);
        } else {
          // Check for API key in environment variables as fallback
          const envKey = (import.meta.env?.VITE_GEMINI_API_KEY as string) || (import.meta.env?.GEMINI_API_KEY as string);
          if (envKey) {
            setApiKey(envKey);
          }
        }
      } catch (err) {
        console.error('Error loading API key:', err);
        setError('Failed to load API key');
      } finally {
        setIsLoading(false);
      }
    };

    loadApiKey();
  }, []);

  // Save API key to localStorage
  const saveApiKey = async (key: string) => {
    try {
      setError(null);
      
      // Validate key format (basic check for Gemini API key format)
      if (!key || typeof key !== 'string' || key.trim().length === 0) {
        throw new Error('API key cannot be empty');
      }
      
      if (!key.startsWith('AIza')) {
        throw new Error('Invalid API key format. Gemini API keys should start with AIza');
      }

      const trimmedKey = key.trim();
      localStorage.setItem(GEMINI_API_KEY_STORAGE_KEY, trimmedKey);
      setApiKey(trimmedKey);
      return { success: true, error: null };
    } catch (err: any) {
      console.error('Error saving API key:', err);
      const errorMessage = err.message || 'Failed to save API key';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  // Remove API key from localStorage
  const removeApiKey = async () => {
    try {
      setError(null);
      localStorage.removeItem(GEMINI_API_KEY_STORAGE_KEY);
      setApiKey(null);
      return { success: true };
    } catch (err) {
      console.error('Error removing API key:', err);
      setError('Failed to remove API key');
      return { success: false };
    }
  };

  // Validate API key by making a simple request to Gemini API
  const validateApiKey = async (key: string): Promise<{ isValid: boolean; error?: string }> => {
    try {
      // Import the GoogleGenAI class dynamically to avoid circular dependencies
      const { GoogleGenAI } = await import('@google/genai');

      const genAI = new GoogleGenAI({ apiKey: key });
      // Use the same API pattern as in the original service
      const result = await genAI.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: 'Hello'
      });

      if (result.text) {
        return { isValid: true };
      } else {
        return { isValid: false, error: 'API key validation failed: No response text' };
      }
    } catch (err: any) {
      console.error('API key validation error:', err);
      let errorMessage = 'Invalid API key';

      if (err.message) {
        errorMessage = err.message;
      } else if (err.status === 400) {
        errorMessage = 'Invalid API key format';
      } else if (err.status === 403) {
        errorMessage = 'API key is not authorized';
      } else if (err.status === 429) {
        errorMessage = 'API quota exceeded';
      }

      return { isValid: false, error: errorMessage };
    }
  };

  // Get the current API key
  const getApiKey = () => {
    return apiKey;
  };

  return {
    apiKey,
    isLoading,
    error,
    saveApiKey,
    removeApiKey,
    validateApiKey,
    getApiKey,
  };
}

