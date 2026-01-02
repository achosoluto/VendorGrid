import React from 'react';
import { Activity, Zap, HardDrive, Cpu, Database } from 'lucide-react';
import { SystemStats } from '../types';
import MockBadge from './MockBadge';

interface TelemetryBarProps {
  stats: SystemStats;
}

const TelemetryBar: React.FC<TelemetryBarProps> = ({ stats }) => {
  const vramPercentage = typeof stats.vramUsed === 'number' && typeof stats.vramTotal === 'number'
    ? (stats.vramUsed / stats.vramTotal) * 100
    : 0;
  
  return (
    <div className="h-16 border-b border-cerebro-border bg-cerebro-surface/50 backdrop-blur flex items-center px-6 justify-between sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <div className="w-3 h-3 rounded-full bg-cerebro-accent animate-pulse shadow-[0_0_8px_#00ff9d]" />
        <span className="text-cerebro-text font-mono font-bold tracking-widest text-lg">
          CEREBRO<span className="text-cerebro-dim">.SYS</span>
        </span>
        {stats.isSimulated && <MockBadge />}
      </div>

      <div className="flex items-center gap-8 text-sm font-mono-numbers">
        {/* Omni-Drive Status */}
        <div className="flex items-center gap-3 border-r border-cerebro-border pr-8">
            <Database size={16} className={stats.driveStatus === 'Mounted' ? 'text-purple-400' : 'text-gray-600'} />
            <div className="flex flex-col">
              <span className="text-[10px] text-cerebro-dim uppercase tracking-tighter">Omni-Drive</span>
              <span className="font-bold text-cerebro-text text-xs">
                {stats.driveStatus || 'Unmounted'} 
                {stats.fileCount !== undefined && <span className="text-purple-400 ml-1">[{stats.fileCount}]</span>}
              </span>
            </div>
        </div>

        {/* VRAM Metric */}
        <div className="flex flex-col w-48">
          <div className="flex justify-between text-xs text-cerebro-dim mb-1 uppercase tracking-wider">
            <span className="flex items-center gap-1"><HardDrive size={10} /> VRAM Usage</span>
            <span className={vramPercentage > 90 ? 'text-red-500' : 'text-cerebro-accent'}>
              {typeof stats.vramUsed === 'number' && typeof stats.vramTotal === 'number'
                ? `${stats.vramUsed.toFixed(1)} / ${stats.vramTotal} GB`
                : 'N/A'}
            </span>
          </div>
          <div className="h-1.5 w-full bg-cerebro-bg rounded-full overflow-hidden border border-cerebro-border">
            <div 
              className={`h-full transition-all duration-500 ease-out ${vramPercentage > 90 ? 'bg-red-500' : 'bg-cerebro-accent'}`}
              style={{ width: `${vramPercentage}%` }}
            />
          </div>
        </div>

        {/* Power Metric */}
        <div className="flex items-center gap-3 border-l border-cerebro-border pl-6">
            <Zap size={16} className="text-yellow-500" />
            <span className="text-xs text-cerebro-dim uppercase">GPU Power</span>
            <span className="font-bold text-cerebro-text">{typeof stats.gpuPower === 'number' ? `${stats.gpuPower} W` : 'N/A'}</span>
        </div>

        {/* Temp Metric */}
        <div className="flex items-center gap-3 border-l border-cerebro-border pl-6">
            <Activity size={16} className="text-red-400" />
            <span className="text-xs text-cerebro-dim uppercase">Core Temp</span>
            <span className="font-bold text-cerebro-text">{stats.gpuTemp}°C</span>
        </div>

        {/* Active Model */}
        <div className="flex items-center gap-3 border-l border-cerebro-border pl-6">
            <Cpu size={16} className="text-blue-400" />
            <span className="text-xs text-cerebro-dim uppercase">Active Model</span>
            <span className="font-bold text-blue-400 truncate max-w-[150px]">{stats.activeModel || 'Idle'}</span>
        </div>
      </div>
    </div>
  );
};

export default TelemetryBar;
