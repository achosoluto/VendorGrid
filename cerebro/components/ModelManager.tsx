import React, { useEffect, useState } from 'react';
import { OllamaModel } from '../types';
import { Trash2, Play, Square, HardDrive, Cpu, AlertTriangle, RefreshCw, Settings, Check } from 'lucide-react';
import { LMStudioService } from '../services/llm/lmstudio';

interface ModelManagerProps {
  activeModel: string | null;
  onSelectModel: (name: string) => void;
}

const ProviderSelector: React.FC = () => {
  const [currentProvider, setCurrentProvider] = useState<string>('gemini');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Load current provider from localStorage
    const savedProvider = localStorage.getItem('preferred_llm_provider') || 'gemini';
    setCurrentProvider(savedProvider);
  }, []);

  const handleProviderChange = (provider: string) => {
    setCurrentProvider(provider);
    localStorage.setItem('preferred_llm_provider', provider);
    setIsOpen(false);
    // Trigger a page refresh to apply the new provider
    window.location.reload();
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 hover:bg-cerebro-surface rounded-lg border border-cerebro-border text-cerebro-dim hover:text-cerebro-accent transition-all flex items-center gap-2 text-xs uppercase font-mono"
      >
        <Settings size={14} />
        {currentProvider}
      </button>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-cerebro-bg border border-cerebro-border rounded-lg shadow-lg z-50">
          <div className="p-2 text-xs uppercase text-cerebro-dim font-mono border-b border-cerebro-border">LLM Provider</div>
          <div className="p-2">
            <button
              onClick={() => handleProviderChange('gemini')}
              className={`w-full text-left p-2 rounded flex items-center gap-2 text-sm ${currentProvider === 'gemini' ? 'bg-cerebro-accent/20 text-cerebro-accent' : 'text-cerebro-text hover:bg-cerebro-surface'}`}
            >
              {currentProvider === 'gemini' && <Check size={14} />}
              Gemini
            </button>
            <button
              onClick={() => handleProviderChange('lmstudio')}
              className={`w-full text-left p-2 rounded flex items-center gap-2 text-sm mt-1 ${currentProvider === 'lmstudio' ? 'bg-cerebro-accent/20 text-cerebro-accent' : 'text-cerebro-text hover:bg-cerebro-surface'}`}
            >
              {currentProvider === 'lmstudio' && <Check size={14} />}
              LM Studio
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const ModelManager: React.FC<ModelManagerProps> = ({ activeModel, onSelectModel }) => {
  const [models, setModels] = useState<OllamaModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const lmStudio = new LMStudioService();

  const [testStatus, setTestStatus] = useState<{ modelId: string; status: 'testing' | 'success' | 'failure' } | null>(null);

  const fetchModels = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetchedModels = await lmStudio.fetchModels();
      setModels(fetchedModels);
    } catch (err) {
      console.error("Failed to fetch models:", err);
      setError("Failed to connect to LM Studio substrate.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
  }, []);

  const handleStartModel = async (name: string) => {
    onSelectModel(name);

    // Run connectivity test
    setTestStatus({ modelId: name, status: 'testing' });
    const success = await lmStudio.testConnection(name);
    setTestStatus({ modelId: name, status: success ? 'success' : 'failure' });

    // Clear status after 3 seconds
    setTimeout(() => {
      setTestStatus(current => current?.modelId === name ? null : current);
    }, 3000);
  };

  const handleUnloadModel = () => {
    onSelectModel('');
    setTestStatus(null);
  };

  return (
    <div className="p-8 max-w-5xl mx-auto w-full">
      <div className="mb-8 border-b border-cerebro-border pb-4 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-cerebro-text mb-2 flex items-center gap-2">
            <HardDrive className="text-cerebro-accent" />
            Local Models
          </h2>
          <p className="text-cerebro-dim font-mono text-sm">LM Studio Command Center</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchModels}
            disabled={isLoading}
            className="p-2 hover:bg-cerebro-surface rounded-lg border border-cerebro-border text-cerebro-dim hover:text-cerebro-accent transition-all flex items-center gap-2 text-xs uppercase font-mono"
          >
            <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <ProviderSelector />
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-900/20 border border-red-500/50 rounded text-red-400 text-sm font-mono">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <div className="bg-cerebro-surface p-4 rounded-lg border border-cerebro-border">
          <div className="text-cerebro-dim text-xs uppercase mb-1">Total Models</div>
          <div className="text-2xl font-bold font-mono">{models.length}</div>
        </div>
        <div className="bg-cerebro-surface p-4 rounded-lg border border-cerebro-border">
          <div className="text-cerebro-dim text-xs uppercase mb-1">Active Model</div>
          <div className="text-sm font-bold font-mono text-cerebro-accent truncate" title={activeModel || 'None'}>
            {activeModel || 'None'}
          </div>
        </div>
        <div className="bg-cerebro-surface p-4 rounded-lg border border-cerebro-border">
          <div className="text-cerebro-dim text-xs uppercase mb-1">Server Status</div>
          <div className="text-2xl font-bold font-mono text-blue-400">
            {isLoading ? 'Scanning...' : 'Connected'}
          </div>
        </div>
      </div>

      <div className="bg-cerebro-surface border border-cerebro-border rounded-lg overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-cerebro-bg border-b border-cerebro-border text-cerebro-dim uppercase text-xs font-mono">
            <tr>
              <th className="px-6 py-4 font-medium">Model Identifier</th>
              <th className="px-6 py-4 font-medium">Quantization</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cerebro-border">
            {models.map((model) => (
              <tr key={model.id} className="hover:bg-cerebro-bg/50 transition-colors group">
                <td className="px-6 py-4 font-medium text-cerebro-text flex items-center gap-2">
                  <Cpu size={14} className="text-gray-500" />
                  <span className="truncate max-w-[200px]" title={model.name}>{model.name}</span>
                </td>
                <td className="px-6 py-4 text-gray-400 font-mono text-xs">{model.quantization}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${activeModel === model.id ? 'bg-green-900/30 text-green-400 border border-green-900' :
                    'bg-gray-800 text-gray-500 border border-gray-700'
                    }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${activeModel === model.id ? 'bg-green-400 animate-pulse' : 'bg-current'}`} />
                    {activeModel === model.id ? 'running' : 'idle'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {activeModel === model.id ? (
                      <button
                        onClick={handleUnloadModel}
                        className="p-1.5 hover:bg-red-500/20 text-red-500 rounded border border-transparent hover:border-red-500/50 transition-all"
                        title="Unload Model"
                      >
                        <Square size={14} fill="currentColor" />
                      </button>
                    ) : (
                      <button
                        onClick={() => handleStartModel(model.id)}
                        className="p-1.5 hover:bg-cerebro-accent/20 text-cerebro-accent rounded border border-transparent hover:border-cerebro-accent/50 transition-all"
                        title="Load Model"
                      >
                        <Play size={14} fill="currentColor" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {models.length === 0 && !isLoading && !error && (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-cerebro-dim italic font-mono">
                  No models discovered on local substrate.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-start gap-3 p-4 bg-purple-900/10 border border-purple-500/30 rounded text-purple-400 text-xs font-mono">
        <AlertTriangle size={16} className="shrink-0 mt-0.5" />
        <p>Substrate Notice: Model loading and unloading availability depends on the LM Studio server configuration. Switch the active model in the chat interface to persist selection.</p>
      </div>
    </div>
  );
};

export default ModelManager;
