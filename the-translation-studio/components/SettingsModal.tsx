
import React, { useState, useEffect, KeyboardEvent } from 'react';
import { useGeminiApiKey } from '../hooks/useGeminiApiKey';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const {
        apiKey,
        saveApiKey,
        removeApiKey,
        validateApiKey,
        error: storageError
    } = useGeminiApiKey();

    const [inputValue, setInputValue] = useState('');
    const [status, setStatus] = useState<'idle' | 'validating' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    // Initialize input with existing key if available
    useEffect(() => {
        if (isOpen && apiKey) {
            setInputValue(apiKey);
        } else if (isOpen) {
            setInputValue('');
            setStatus('idle');
            setErrorMessage(null);
        }
    }, [isOpen, apiKey]);

    // Update error message from hook if it changes
    useEffect(() => {
        if (storageError) {
            setStatus('error');
            setErrorMessage(storageError);
        }
    }, [storageError]);

    // Handle Escape key to close modal
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    if (!isOpen) return null;

    const handleSave = async () => {
        if (!inputValue.trim()) {
            setStatus('error');
            setErrorMessage('Please enter an API key');
            return;
        }

        setStatus('validating');
        setErrorMessage(null);

        // 1. Validate the key first
        const validation = await validateApiKey(inputValue);

        if (!validation.isValid) {
            setStatus('error');
            setErrorMessage(validation.error || 'Invalid API key');
            return;
        }

        // 2. If valid, save it
        const result = await saveApiKey(inputValue);

        if (result.success) {
            setStatus('success');
            setTimeout(() => {
                onClose();
                setStatus('idle');
            }, 1500);
        } else {
            setStatus('error');
            setErrorMessage(result.error || 'Failed to save key');
        }
    };

    const handleRemove = async () => {
        if (window.confirm('Are you sure you want to remove your API key? You will need to re-enter it to use translation features.')) {
            await removeApiKey();
            setInputValue('');
            setStatus('idle');
            onClose();
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose}>
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200 dark:border-slate-800 transform transition-all scale-100" onClick={(e) => e.stopPropagation()}>

                {/* Header */}
                <div className="px-6 py-4 border-b border-gray-200 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-900/50">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <svg className="w-5 h-5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Settings
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-6">

                    <div className="space-y-2">
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Gemini API Key
                        </label>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Your API key is stored locally in your browser and used directly to communicate with Google's API.
                        </p>

                        <div className="relative">
                            <input
                                type="password"
                                value={inputValue}
                                onChange={(e) => {
                                    setInputValue(e.target.value);
                                    if (status === 'error') setStatus('idle');
                                }}
                                placeholder="AIza..."
                                className={`w-full px-4 py-2 bg-gray-50 dark:bg-slate-800 border rounded-xl focus:outline-none focus:ring-2 transition-all ${status === 'error'
                                        ? 'border-red-300 focus:ring-red-200'
                                        : status === 'success'
                                            ? 'border-green-300 focus:ring-green-200'
                                            : 'border-gray-200 dark:border-slate-700 focus:ring-indigo-100 dark:focus:ring-indigo-900'
                                    } text-gray-900 dark:text-white placeholder-gray-400`}
                            />

                            {status === 'validating' && (
                                <div className="absolute right-3 top-2.5">
                                    <svg className="animate-spin h-5 w-5 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                </div>
                            )}

                            {status === 'success' && (
                                <div className="absolute right-3 top-2.5">
                                    <svg className="h-5 w-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                            )}
                        </div>

                        {errorMessage && (
                            <p className="text-sm text-red-500 mt-1 flex items-center gap-1 animate-fade-in">
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {errorMessage}
                            </p>
                        )}

                        <div className="flex justify-between items-center pt-2">
                            <a
                                href="https://aistudio.google.com/app/apikey"
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-indigo-500 hover:text-indigo-600 hover:underline flex items-center gap-1"
                            >
                                Get a Gemini API Key
                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </a>

                            {apiKey && (
                                <button
                                    onClick={handleRemove}
                                    className="text-xs text-red-500 hover:text-red-700 hover:underline"
                                >
                                    Remove stored key
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-4 bg-gray-50 dark:bg-slate-900/50 border-t border-gray-200 dark:border-slate-800 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={status === 'validating' || !inputValue.trim()}
                        className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition-all shadow-sm ${status === 'validating' || !inputValue.trim()
                                ? 'bg-indigo-400 cursor-not-allowed'
                                : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow'
                            }`}
                    >
                        {status === 'validating' ? 'Verifying...' : 'Verify & Save'}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default SettingsModal;
