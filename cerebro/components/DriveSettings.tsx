
import React, { useState } from 'react';
import { DriveConfig } from '../types';
import { Cloud, Check, RefreshCw, Folder, Plus, X, AlertCircle } from 'lucide-react';
import MockBadge from './MockBadge';

interface DriveSettingsProps {
  config: DriveConfig;
  onUpdateConfig: (newConfig: DriveConfig) => void;
}

const DriveSettings: React.FC<DriveSettingsProps> = ({ config, onUpdateConfig }) => {
  const [isConnecting, setIsConnecting] = useState(false);

  const handleConnect = () => {
    setIsConnecting(true);
    // Simulate OAuth flow
    setTimeout(() => {
      onUpdateConfig({
        ...config,
        isConnected: !config.isConnected,
        lastSync: new Date()
      });
      setIsConnecting(false);
    }, 1500);
  };

  const handleSync = () => {
    onUpdateConfig({ ...config, lastSync: new Date() });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto w-full">
      <div className="mb-8 border-b border-cerebro-border pb-4 flex justify-between items-end">
        <div>
            <h2 className="text-2xl font-bold text-cerebro-text mb-2 flex items-center gap-2">
                <Cloud className="text-cerebro-accent" />
                Drive Integration
                {config.isSimulated && <MockBadge />}
            </h2>
            <p className="text-cerebro-dim font-mono text-sm">Cloud-to-Local Knowledge Sync</p>
        </div>
        
        {config.isConnected && (
            <div className="text-right">
                <div className="text-xs text-cerebro-dim mb-1">LAST SYNC</div>
                <div className="text-sm font-mono text-cerebro-text">
                    {config.lastSync?.toLocaleString() || 'Never'}
                </div>
            </div>
        )}
      </div>

      {/* Connection Status Card */}
      <div className="bg-cerebro-surface border border-cerebro-border rounded-lg p-6 mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${config.isConnected ? 'bg-green-500/10 text-green-500' : 'bg-gray-800 text-gray-500'}`}>
                <Cloud size={24} />
            </div>
            <div>
                <h3 className="font-semibold text-cerebro-text flex items-center gap-2">
                  Google Drive Connection
                  {config.isSimulated && <MockBadge label="SIMULATED STATUS" />}
                </h3>
                <p className="text-sm text-cerebro-dim">
                    {config.isConnected ? 'Connected to workspace@cerebro.ai' : 'No account connected'}
                </p>
            </div>
        </div>
        <div className="flex gap-3">
            {config.isConnected && (
                <button 
                    onClick={handleSync}
                    className="px-4 py-2 bg-cerebro-bg border border-cerebro-border text-cerebro-text rounded hover:bg-cerebro-border transition-colors flex items-center gap-2 text-sm"
                >
                    <RefreshCw size={14} /> Sync Now
                </button>
            )}
            <button 
                onClick={handleConnect}
                disabled={isConnecting}
                className={`px-4 py-2 rounded font-medium text-sm flex items-center gap-2 transition-all ${
                    config.isConnected 
                        ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/30' 
                        : 'bg-cerebro-accent text-black hover:bg-cerebro-accent/90'
                }`}
            >
                {isConnecting ? (
                    <RefreshCw size={14} className="animate-spin" />
                ) : config.isConnected ? (
                    <>Disconnect</>
                ) : (
                    <>Connect Account</>
                )}
            </button>
        </div>
      </div>

      {/* Folder Mapping */}
      {config.isConnected && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-cerebro-text text-sm uppercase tracking-wider flex items-center gap-2">
                  Mapped Directories
                  {config.isSimulated && <MockBadge label="MOCK DATA" />}
                </h3>
                <button className="text-xs flex items-center gap-1 text-cerebro-accent hover:underline">
                    <Plus size={12} /> Add Mapping
                </button>
            </div>
            
            <div className="space-y-3">
                {config.mappedFolders.map((folder, idx) => (
                    <div key={idx} className="bg-cerebro-surface border border-cerebro-border rounded p-4 flex items-center justify-between group hover:border-cerebro-dim transition-colors">
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-3 w-48">
                                <Cloud size={16} className="text-cerebro-dim" />
                                <span className="font-mono text-sm text-gray-300 truncate">{folder.cloudPath}</span>
                            </div>
                            <div className="text-cerebro-dim">→</div>
                            <div className="flex items-center gap-3">
                                <Folder size={16} className="text-cerebro-dim" />
                                <span className="font-mono text-sm text-gray-300">{folder.localPath}</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                                folder.status === 'synced' ? 'bg-green-900/20 border-green-900 text-green-500' :
                                folder.status === 'pending' ? 'bg-yellow-900/20 border-yellow-900 text-yellow-500' :
                                'bg-red-900/20 border-red-900 text-red-500'
                            }`}>
                                {folder.status}
                            </span>
                            <button className="text-gray-600 hover:text-red-500 transition-colors">
                                <X size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 p-4 bg-blue-900/10 border border-blue-900/30 rounded flex gap-3 text-sm text-blue-200/80">
                <AlertCircle size={18} className="shrink-0 text-blue-400" />
                <p>
                    Cerebro will automatically ingest PDF, TXT, and MD files from mapped folders. 
                    Changes in Drive are reflected locally every {config.syncInterval} minutes.
                </p>
            </div>
          </div>
      )}
    </div>
  );
};

export default DriveSettings;
