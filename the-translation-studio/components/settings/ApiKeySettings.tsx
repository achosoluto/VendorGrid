import React, { useState } from 'react';
import { useGeminiApiKey } from '../../hooks/useGeminiApiKey';

interface ApiKeySettingsProps {
  onApiKeyChange?: (hasApiKey: boolean) => void;
}

const ApiKeySettings: React.FC<ApiKeySettingsProps> = ({ onApiKeyChange }) => {
  const { 
    apiKey, 
    isLoading, 
    error, 
    saveApiKey, 
    removeApiKey, 
    validateApiKey 
  } = useGeminiApiKey();
  
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [validationResult, setValidationResult] = useState<{ isValid: boolean; error?: string } | null>(null);

  const handleSave = async () => {
    setIsSaving(true);
    setValidationResult(null);
    
    try {
      // First validate the API key
      const validation = await validateApiKey(apiKeyInput);
      setValidationResult(validation);
      
      if (validation.isValid) {
        const result = await saveApiKey(apiKeyInput);
        if (result.success) {
          onApiKeyChange?.(true);
        }
      }
    } catch (err) {
      console.error('Error saving API key:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemove = async () => {
    const result = await removeApiKey();
    if (result.success) {
      setApiKeyInput('');
      setValidationResult(null);
      onApiKeyChange?.(false);
    }
  };

  const handleValidate = async () => {
    if (!apiKeyInput.trim()) {
      setValidationResult({ isValid: false, error: 'Please enter an API key first' });
      return;
    }
    
    const validation = await validateApiKey(apiKeyInput);
    setValidationResult(validation);
  };

  // Show a masked version of the API key if it exists
  const maskedApiKey = apiKey 
    ? apiKey.substring(0, 3) + '*'.repeat(Math.max(0, apiKey.length - 6)) + apiKey.substring(apiKey.length - 3)
    : '';

  if (isLoading) {
    return (
      <div className="p-6 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
        <div className="flex items-center justify-center h-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Gemini API Key</h3>
      
      <div className="space-y-4">
        {apiKey ? (
          <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-slate-300 mb-1">Current API Key</p>
                <p className="font-mono text-gray-900 dark:text-white">{maskedApiKey}</p>
              </div>
              <button
                onClick={handleRemove}
                className="px-3 py-1.5 text-sm bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg border border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                Enter your Gemini API key
              </label>
              <input
                type="password"
                id="apiKey"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handleValidate}
                disabled={isSaving || !apiKeyInput.trim()}
                className="px-4 py-2 text-sm bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-slate-300 rounded-lg border border-gray-300 dark:border-slate-600 hover:bg-gray-200 dark:hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Validate
              </button>
              
              <button
                onClick={handleSave}
                disabled={isSaving || !apiKeyInput.trim()}
                className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSaving ? 'Saving...' : 'Save Key'}
              </button>
            </div>
          </div>
        )}
        
        {validationResult && (
          <div className={`p-3 rounded-lg ${validationResult.isValid ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'}`}>
            {validationResult.isValid ? (
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                API key is valid!
              </div>
            ) : (
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                {validationResult.error || 'Invalid API key'}
              </div>
            )}
          </div>
        )}
        
        {error && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300">
            <div className="flex items-center">
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          </div>
        )}
        
        <div className="text-xs text-gray-500 dark:text-slate-400 mt-3">
          <p>Your API key is stored locally in your browser and never sent to any server except Google's Gemini API.</p>
          <p className="mt-1">You can get your API key from the{' '}
            <a 
              href="https://aistudio.google.com/app/apikey" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Google AI Studio
            </a>
            .</p>
        </div>
      </div>
    </div>
  );
};

export default ApiKeySettings;