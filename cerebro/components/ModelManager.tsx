import React from 'react';
import { OllamaModel } from '../types';
import { Trash2, Play, Square, HardDrive, Cpu, AlertTriangle } from 'lucide-react';
import MockBadge from './MockBadge';

interface ModelManagerProps {
  models: OllamaModel[];
  onKillProcess: (id: string) => void;
  onStartModel: (id: string) => void;
}

const ModelManager: React.FC<ModelManagerProps> = ({ models, onKillProcess, onStartModel }) => {
  return (
    <div className="p-8 max-w-5xl mx-auto w-full">
      <div className="mb-8 border-b border-cerebro-border pb-4">
        <h2 className="text-2xl font-bold text-cerebro-text mb-2 flex items-center gap-2">
            <HardDrive className="text-cerebro-accent" />
            Local Models
        </h2>
        <div className="flex items-center gap-2">
          <p className="text-cerebro-dim font-mono text-sm">Ollama Runtime Management</p>
          {models.some(m => m.isSimulated) && <MockBadge />}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {/* Stat Cards */}
        <div className="bg-cerebro-surface p-4 rounded-lg border border-cerebro-border">
            <div className="text-cerebro-dim text-xs uppercase mb-1">Total Models</div>
            <div className="text-2xl font-bold font-mono">{models.length}</div>
        </div>
        <div className="bg-cerebro-surface p-4 rounded-lg border border-cerebro-border">
            <div className="text-cerebro-dim text-xs uppercase mb-1">Running Processes</div>
            <div className="text-2xl font-bold font-mono text-cerebro-accent">
                {models.filter(m => m.status === 'running').length}
            </div>
        </div>
        <div className="bg-cerebro-surface p-4 rounded-lg border border-cerebro-border">
            <div className="text-cerebro-dim text-xs uppercase mb-1">Total VRAM Allocated</div>
            <div className="text-2xl font-bold font-mono text-blue-400">
                {models.reduce((acc, m) => m.status === 'running' ? acc + m.vramFootprintEstimate : acc, 0).toFixed(1)} GB
            </div>
        </div>
      </div>

      <div className="bg-cerebro-surface border border-cerebro-border rounded-lg overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-cerebro-bg border-b border-cerebro-border text-cerebro-dim uppercase text-xs font-mono">
            <tr>
              <th className="px-6 py-4 font-medium">Model Name</th>
              <th className="px-6 py-4 font-medium">Quantization</th>
              <th className="px-6 py-4 font-medium">Size</th>
              <th className="px-6 py-4 font-medium">VRAM (Est)</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cerebro-border">
            {models.map((model) => (
              <tr key={model.id} className="hover:bg-cerebro-bg/50 transition-colors group">
                <td className="px-6 py-4 font-medium text-cerebro-text flex items-center gap-2">
                    <Cpu size={14} className="text-gray-500" />
                    {model.name}
                    {model.isSimulated && <MockBadge />}
                </td>
                <td className="px-6 py-4 text-gray-400 font-mono text-xs">{model.quantization}</td>
                <td className="px-6 py-4 text-gray-400 font-mono text-xs">{model.size}</td>
                <td className="px-6 py-4 text-gray-400 font-mono text-xs">{model.vramFootprintEstimate} GB</td>
                <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                        model.status === 'running' ? 'bg-green-900/30 text-green-400 border border-green-900' :
                        model.status === 'idle' ? 'bg-yellow-900/30 text-yellow-400 border border-yellow-900' :
                        'bg-gray-800 text-gray-500 border border-gray-700'
                    }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${model.status === 'running' ? 'bg-green-400 animate-pulse' : 'bg-current'}`} />
                        {model.status}
                    </span>
                </td>
                <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {model.status === 'running' ? (
                            <button 
                                onClick={() => onKillProcess(model.id)}
                                className="p-1.5 hover:bg-red-500/20 text-red-500 rounded border border-transparent hover:border-red-500/50 transition-all"
                                title="Kill Process (SIGKILL)"
                            >
                                <Square size={14} fill="currentColor" />
                            </button>
                        ) : (
                            <button 
                                onClick={() => onStartModel(model.id)}
                                className="p-1.5 hover:bg-cerebro-accent/20 text-cerebro-accent rounded border border-transparent hover:border-cerebro-accent/50 transition-all"
                                title="Load Model"
                            >
                                <Play size={14} fill="currentColor" />
                            </button>
                        )}
                        <button className="p-1.5 hover:bg-cerebro-dim/20 text-cerebro-dim hover:text-gray-300 rounded transition-all">
                            <Trash2 size={14} />
                        </button>
                    </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <div className="mt-4 flex items-start gap-3 p-4 bg-yellow-900/10 border border-yellow-900/30 rounded text-yellow-500/80 text-xs">
         <AlertTriangle size={16} className="shrink-0 mt-0.5" />
         <p>Warning: Killing active processes may result in VRAM fragmentation. Ensure all inference tasks are completed before force-stopping models.</p>
      </div>
    </div>
  );
};

export default ModelManager;
