import React, { useEffect, useState } from 'react';

interface VerificationResult {
  success: boolean;
  message: string;
  details: any;
}

interface VerificationProps {
  onRun?: () => Promise<VerificationResult[]>;
}

const VerificationPanel: React.FC<VerificationProps> = ({ onRun }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<VerificationResult[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  const handleRunVerification = async () => {
    if (!onRun) return;

    setIsRunning(true);
    setResults([]);
    
    try {
      const verificationResults = await onRun();
      setResults(verificationResults);
    } catch (error) {
      console.error('Verification failed:', error);
      setResults([{
        success: false,
        message: 'Verification Suite Failed',
        details: { error: error instanceof Error ? error.message : error }
      }]);
    } finally {
      setIsRunning(false);
    }
  };

  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  const successCount = results.filter(r => r.success).length;
  const totalCount = results.length;

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={toggleVisibility}
        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg shadow-lg transition-colors"
      >
        {isVisible ? 'Hide' : 'Show'} RAG Verification
      </button>

      {isVisible && (
        <div className="absolute bottom-16 right-0 w-96 bg-gray-900 border border-gray-700 rounded-lg shadow-xl p-4 max-h-96 overflow-y-auto">
          <div className="flex justify-between items-center mb-3">
            <h3 className="text-lg font-semibold text-white">RAG Verification</h3>
            <button
              onClick={handleRunVerification}
              disabled={isRunning}
              className={`px-3 py-1 rounded ${
                isRunning 
                  ? 'bg-gray-600 cursor-not-allowed' 
                  : 'bg-green-600 hover:bg-green-700'
              } text-white text-sm`}
            >
              {isRunning ? 'Running...' : 'Run Test'}
            </button>
          </div>

          {results.length > 0 && (
            <div className="space-y-2">
              <div className="text-sm text-gray-400">
                Results: {successCount}/{totalCount} passed
              </div>
              
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`p-2 rounded text-sm ${
                    result.success 
                      ? 'bg-green-900/50 border border-green-500/50' 
                      : 'bg-red-900/50 border border-red-500/50'
                  }`}
                >
                  <div className="font-medium">
                    {result.success ? '✅' : '❌'} {result.message}
                  </div>
                  <details className="mt-1 text-xs text-gray-300">
                    <summary>Details</summary>
                    <pre className="mt-1 whitespace-pre-wrap overflow-auto max-h-32">
                      {JSON.stringify(result.details, null, 2)}
                    </pre>
                  </details>
                </div>
              ))}
            </div>
          )}

          {results.length === 0 && (
            <div className="text-sm text-gray-400 text-center py-4">
              Click "Run Test" to verify RAG functionality
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VerificationPanel;