
import React, { useState, useEffect } from 'react';
import { HardDrive, RefreshCw, Folder, Plus, X, AlertCircle, Database } from 'lucide-react';
import { Substrate } from '../types';
import { omniDriveService } from '../services/omniDriveService';
import { db } from '../services/db';

const DriveSettings: React.FC = () => {
  const [substrates, setSubstrates] = useState<Substrate[]>([]);
  const [isMounting, setIsMounting] = useState(false);
  const [fileCount, setFileCount] = useState(0);

  const loadData = async () => {
    const allSubstrates = await omniDriveService.getSubstrates();
    setSubstrates(allSubstrates);
    const count = await db.files.count();
    setFileCount(count);
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleMount = async () => {
    setIsMounting(true);
    await omniDriveService.mountSubstrate();
    await loadData();
    setIsMounting(false);
  };

  const handleSync = async (substrate: Substrate) => {
    await omniDriveService.scanSubstrate(substrate);
    await loadData();
  };

  const handleRemove = async (id: number) => {
    if (confirm('Are you sure you want to unmount this substrate? Metadata will be preserved but the link will be broken.')) {
        await db.substrates.delete(id);
        // Also remove files associated with this substrate? 
        // For now let's just remove the substrate link.
        await loadData();
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto w-full">
      <div className="mb-8 border-b border-cerebro-border pb-4 flex justify-between items-end">
        <div>
            <h2 className="text-2xl font-bold text-cerebro-text mb-2 flex items-center gap-2">
                <Database className="text-purple-400" />
                Omni-Drive Management
            </h2>
            <p className="text-cerebro-dim font-mono text-sm">Local Substrate Knowledge Indexing</p>
        </div>
        
        <div className="text-right">
            <div className="text-xs text-cerebro-dim mb-1">TOTAL INDEXED</div>
            <div className="text-sm font-mono text-cerebro-text">
                {fileCount} Files
            </div>
        </div>
      </div>

      {/* Main Action Card */}
      <div className="bg-cerebro-surface border border-cerebro-border rounded-lg p-6 mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${substrates.length > 0 ? 'bg-purple-500/10 text-purple-500' : 'bg-gray-800 text-gray-500'}`}>
                <HardDrive size={24} />
            </div>
            <div>
                <h3 className="font-semibold text-cerebro-text">
                  Local Substrate Engine
                </h3>
                <p className="text-sm text-cerebro-dim">
                    {substrates.length > 0 ? `${substrates.length} directories mounted` : 'No local directories mounted'}
                </p>
            </div>
        </div>
        <button 
            onClick={handleMount}
            disabled={isMounting}
            className="px-4 py-2 bg-purple-600 text-white rounded font-medium text-sm flex items-center gap-2 hover:bg-purple-700 transition-all disabled:opacity-50"
        >
            {isMounting ? <RefreshCw size={14} className="animate-spin" /> : <Plus size={14} />}
            Mount New Substrate
        </button>
      </div>

      {/* Substrates List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-cerebro-text text-sm uppercase tracking-wider flex items-center gap-2">
              Active Substrates
            </h3>
        </div>
        
        <div className="space-y-3">
            {substrates.map((substrate) => (
                <div key={substrate.id} className="bg-cerebro-surface border border-cerebro-border rounded p-4 flex items-center justify-between group hover:border-purple-500/50 transition-colors">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3">
                            <Folder size={16} className="text-purple-400" />
                            <span className="font-mono text-sm text-gray-300">{substrate.name}</span>
                        </div>
                        <div className="text-xs text-cerebro-dim font-mono">
                            Last Synced: {new Date(substrate.lastSynced).toLocaleString()}
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            onClick={() => handleSync(substrate)}
                            className="p-2 text-gray-400 hover:text-purple-400 transition-colors"
                            title="Re-scan substrate"
                        >
                            <RefreshCw size={14} />
                        </button>
                        <button 
                            onClick={() => substrate.id && handleRemove(substrate.id)}
                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            title="Unmount substrate"
                        >
                            <X size={16} />
                        </button>
                    </div>
                </div>
            ))}
            {substrates.length === 0 && (
                <div className="text-center py-12 border border-dashed border-cerebro-border rounded">
                    <p className="text-cerebro-dim text-sm font-mono">No active substrates found.</p>
                </div>
            )}
        </div>

        <div className="mt-8 p-4 bg-purple-900/10 border border-purple-500/30 rounded flex gap-3 text-sm text-purple-200/80">
            <AlertCircle size={18} className="shrink-0 text-purple-400" />
            <p>
                Omni-Drive recursively scans mounted directories. Only .md and .txt files are indexed for full-text search. 
                Other file types are tracked via metadata.
            </p>
        </div>
      </div>
    </div>
  );
};

export default DriveSettings;
