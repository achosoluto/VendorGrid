import React from 'react';
import { useLLMCache } from '../hooks/useLLMCache';
import { ABGroup } from '../services/abTestService';

const CacheStats: React.FC = () => {
  const { stats, loading, error, refreshStats, clearCache, abGroup, switchAbGroup } = useLLMCache();

  const handleClearCache = async () => {
    if (window.confirm('Are you sure you want to clear the LLM interaction cache? This will remove all saved translations and glossary extractions.')) {
      await clearCache();
    }
  };

  const handleSwitchGroup = (group: ABGroup) => {
    if (window.confirm(`Switch to ${group} group? This will affect caching behavior for all LLM requests.`)) {
      switchAbGroup(group);
    }
  };

  const formatSize = (bytes: number) => {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading cache statistics...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
        <p className="font-medium">Error loading cache stats</p>
        <p className="text-sm">{error}</p>
        <button 
          onClick={refreshStats}
          className="mt-2 text-sm font-semibold underline hover:text-red-800"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
        <h3 className="text-lg font-semibold text-gray-900">LLM Interaction Cache</h3>
        <div className="flex space-x-2">
          <button
            onClick={refreshStats}
            disabled={loading}
            className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button
            onClick={handleClearCache}
            disabled={loading}
            className="px-3 py-1.5 text-sm font-medium text-red-600 bg-white border border-red-200 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 transition-colors"
          >
            Clear Cache
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* A/B Testing Section */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">A/B Test Group:</span>
              <span className={`px-3 py-1 text-sm font-semibold rounded-full ${
                abGroup === 'treatment' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-200 text-gray-800'
              }`}>
                {abGroup === 'treatment' ? 'Treatment (Caching Enabled)' : 'Control (Caching Disabled)'}
              </span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => handleSwitchGroup('treatment')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  abGroup === 'treatment'
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                Treatment
              </button>
              <button
                onClick={() => handleSwitchGroup('control')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  abGroup === 'control'
                    ? 'bg-gray-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                Control
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            {abGroup === 'treatment' 
              ? 'Caching is enabled - repeated LLM requests will be served from cache when possible.'
              : 'Caching is disabled - all LLM requests will go directly to the API for testing purposes.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Entries */}
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
            <p className="text-sm font-medium text-blue-600 uppercase tracking-wider">Total Entries</p>
            <p className="mt-1 text-2xl font-bold text-blue-900">{stats.totalEntries}</p>
          </div>

          {/* Cache Size */}
          <div className="p-4 bg-green-50 rounded-lg border border-green-100">
            <p className="text-sm font-medium text-green-600 uppercase tracking-wider">Cache Size</p>
            <p className="mt-1 text-2xl font-bold text-green-900">{formatSize(stats.totalSizeBytes)}</p>
          </div>

          {/* Hit Rate */}
          <div className="p-4 bg-purple-50 rounded-lg border border-purple-100">
            <p className="text-sm font-medium text-purple-600 uppercase tracking-wider">Hit Rate</p>
            <p className="mt-1 text-2xl font-bold text-purple-900">{stats.hitRate.toFixed(1)}%</p>
          </div>

          {/* Tokens Saved */}
          <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
            <p className="text-sm font-medium text-amber-600 uppercase tracking-wider">Tokens Saved</p>
            <p className="mt-1 text-2xl font-bold text-amber-900">{stats.tokensSaved.toLocaleString()}</p>
          </div>
        </div>

        <div className="mt-6 text-sm text-gray-500 flex items-center">
          <svg className="w-4 h-4 mr-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="Step 13: 13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Caching reduces API costs and improves response times for repeated operations.
        </div>
      </div>
    </div>
  );
};

export default CacheStats;
