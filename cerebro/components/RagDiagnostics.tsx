import React, { useState, useEffect } from 'react';
import { Database, Search, Activity, ShieldCheck, AlertCircle, Trash2 } from 'lucide-react';
import { vectorService } from '../services/vectorService';
import { ragService } from '../services/ragService';

const RagDiagnostics: React.FC = () => {
  const [stats, setStats] = useState(vectorService.getStats());
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null);

  useEffect(() => {
    const checkHealth = async () => {
      const healthy = await ragService.checkHealth();
      setIsHealthy(healthy);
    };
    checkHealth();

    const interval = setInterval(() => {
      setStats(vectorService.getStats());
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const handleTestSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const results = await vectorService.search(searchQuery);
      setSearchResults(results);
    } catch (error) {
      console.error('Diagnostic search failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearIndex = () => {
    if (window.confirm('Are you sure you want to clear the vector index?')) {
      vectorService.clearIndex();
      setStats(vectorService.getStats());
      setSearchResults([]);
    }
  };

  return (
    <div className="bg-cerebro-surface border border-cerebro-border rounded-xl p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center gap-3">
          <Database className="text-purple-400" size={20} />
          <h2 className="text-lg font-mono uppercase tracking-tighter">Cognitive Synthesis Diagnostics</h2>
        </div>
        <div className="flex items-center gap-2">
          {isHealthy === null ? (
            <Activity className="text-gray-500 animate-pulse" size={16} />
          ) : isHealthy ? (
            <div className="flex items-center gap-1.5 text-green-400 text-[10px] font-mono uppercase">
              <ShieldCheck size={14} /> System Operational
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-red-400 text-[10px] font-mono uppercase">
              <AlertCircle size={14} /> System Critical
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-black/20 p-4 rounded-lg border border-white/5">
          <div className="text-[10px] text-gray-500 font-mono uppercase mb-1">Indexed Chunks</div>
          <div className="text-2xl font-mono text-purple-400">{stats.chunkCount}</div>
        </div>
        <div className="bg-black/20 p-4 rounded-lg border border-white/5">
          <div className="text-[10px] text-gray-500 font-mono uppercase mb-1">Embedding Model</div>
          <div className="text-sm font-mono text-gray-300 truncate" title={stats.modelName}>
            {stats.modelName.split('/').pop()}
          </div>
        </div>
        <div className="bg-black/20 p-4 rounded-lg border border-white/5">
          <div className="text-[10px] text-gray-500 font-mono uppercase mb-1">Initialization</div>
          <div className={`text-sm font-mono ${stats.isInitialized ? 'text-green-400' : 'text-amber-400'}`}>
            {stats.isInitialized ? 'COMPLETED' : 'PENDING'}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-mono uppercase text-gray-400 tracking-widest">Vector Search Test</h3>
          <button 
            onClick={handleClearIndex}
            className="text-[10px] font-mono text-red-400/60 hover:text-red-400 flex items-center gap-1 transition-colors"
          >
            <Trash2 size={12} /> Purge Index
          </button>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleTestSearch()}
            placeholder="Enter test query..."
            className="flex-1 bg-black/40 border border-white/10 rounded-lg px-4 py-2 text-sm font-sans focus:outline-none focus:border-purple-500/50 transition-colors"
          />
          <button
            onClick={handleTestSearch}
            disabled={isSearching || !searchQuery.trim()}
            className="bg-purple-600 hover:bg-purple-500 disabled:opacity-30 px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            {isSearching ? <Activity size={16} className="animate-spin" /> : <Search size={16} />}
            <span className="text-xs font-mono uppercase">Search</span>
          </button>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto custom-scrollbar pr-2">
          {searchResults.length === 0 && !isSearching && (
            <div className="text-center py-8 text-gray-600 text-xs font-mono italic">
              No active search results. Enter a query to test retrieval.
            </div>
          )}
          {searchResults.map((result, idx) => (
            <div key={idx} className="bg-black/20 p-3 rounded-lg border border-purple-500/10 text-xs">
              <div className="flex justify-between items-center mb-2">
                <span className="text-purple-400 font-mono text-[10px] uppercase">Rank #{idx + 1}</span>
                <span className="text-gray-500 font-mono text-[10px]">Score: {(result.score * 100).toFixed(1)}%</span>
              </div>
              <p className="text-gray-300 leading-relaxed line-clamp-3">{result.text}</p>
              <div className="mt-2 pt-2 border-t border-white/5 text-[9px] text-gray-500 truncate">
                Source: {result.title}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default RagDiagnostics;