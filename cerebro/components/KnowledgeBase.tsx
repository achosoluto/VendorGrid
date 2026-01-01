import React, { useState, useEffect, useMemo } from 'react';
import { Search, Activity, Cpu, Database, Network, Zap, Info, ArrowUpRight, Filter, Layers, Pause, Play } from 'lucide-react';
import { KnowledgeNode } from '../types';
import MockBadge from './MockBadge';

const KnowledgeBase: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [isMarqueePaused, setIsMarqueePaused] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(document.hidden);

  const nodes: KnowledgeNode[] = useMemo(() => [
    { id: 'chomsky', label: 'Noam Chomsky', type: 'concept', x: 25, y: 30, connections: ['pinker', 'russell'], weight: 0.95, isSimulated: true },
    { id: 'feynman', label: 'Richard Feynman', type: 'concept', x: 75, y: 25, connections: ['russell'], weight: 0.92, isSimulated: true },
    { id: 'hitchens', label: 'Christopher Hitchens', type: 'concept', x: 20, y: 70, connections: ['russell', 'pinker'], weight: 0.88, isSimulated: true },
    { id: 'pinker', label: 'Steven Pinker', type: 'concept', x: 45, y: 45, connections: ['chomsky', 'hitchens'], weight: 0.90, isSimulated: true },
    { id: 'russell', label: 'Bertrand Russell', type: 'concept', x: 50, y: 65, connections: ['chomsky', 'feynman', 'hitchens'], weight: 0.98, isSimulated: true },
    { id: 'dhh', label: 'DHH Persona', type: 'agent', x: 80, y: 75, connections: ['prompt'], weight: 0.85, isSimulated: true },
    { id: 'prompt', label: 'Prompt Specialist', type: 'agent', x: 85, y: 40, connections: ['dhh'], weight: 0.82, isSimulated: true },
    { id: 'cerebro', label: 'Cerebro Prime', type: 'agent', x: 50, y: 15, connections: ['chomsky', 'feynman', 'russell', 'dhh', 'prompt'], weight: 1.0, isSimulated: true },
  ], []);

  // Filter logic
  const filteredNodeIds = useMemo(() => {
    if (!searchQuery.trim()) return nodes.map(n => n.id);
    const query = searchQuery.toLowerCase();
    return nodes
      .filter(n => n.label.toLowerCase().includes(query))
      .map(n => n.id);
  }, [searchQuery, nodes]);

  const [activeInference, setActiveInference] = useState<string[]>([]);

  useEffect(() => {
    const handleVisibilityChange = () => setIsTabHidden(document.hidden);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  useEffect(() => {
    const logs = [
      "SYNTHESIZING: Macro-economic shifts in Pan-Asian hubs...",
      "QUERYING: Local vector store for 'thermal entropy'...",
      "REFINING: Semantic relationships between 'Node_7' and 'Node_2'...",
      "EMBEDDING: New research document 0xFA32..."
    ];
    let i = 0;
    const interval = setInterval(() => {
      if (!isMarqueePaused && !isTabHidden) {
        setActiveInference(prev => [logs[i % logs.length], ...prev.slice(0, 3)]);
        i++;
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [isMarqueePaused, isTabHidden]);

  return (
    <div className="flex h-full w-full bg-cerebro-bg relative overflow-hidden text-cerebro-text font-sans">

      {/* 1. INFERENCE HUD */}
      <div className="absolute top-0 left-0 right-0 h-10 bg-cerebro-surface/80 border-b cerebro-border backdrop-blur-md z-20 flex items-center px-6 overflow-hidden">
        <div className="flex items-center gap-4 mr-6 shrink-0">
          <div className="flex items-center gap-2">
            <Activity size={14} className="text-purple-400 animate-pulse" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-purple-400">Inference_Stream</span>
            <MockBadge />
          </div>
          <button
            onClick={() => setIsMarqueePaused(!isMarqueePaused)}
            className="p-1 hover:bg-white/10 rounded transition-colors text-cerebro-dim"
          >
            {isMarqueePaused ? <Play size={10} /> : <Pause size={10} />}
          </button>
        </div>
        <div
          className="flex gap-12 whitespace-nowrap animate-[marquee_30s_linear_infinite]"
          style={{ animationPlayState: (isMarqueePaused || isTabHidden) ? 'paused' : 'running' }}
        >
          {activeInference.concat(activeInference).map((log, idx) => (
            <span key={idx} className="text-[10px] font-mono text-cerebro-dim lowercase tracking-tighter flex items-center gap-2">
              <span className="w-1 h-1 bg-purple-500/50 rounded-full" />
              {log}
            </span>
          ))}
        </div>
      </div>

      {/* 2. THE CONSTELLATION */}
      <div className="flex-1 relative flex items-center justify-center p-12">
        <svg className="w-full h-full max-w-4xl max-h-[600px] pointer-events-none absolute inset-0 m-auto opacity-40">
          {nodes.map(node => node.connections.map(targetId => {
            const target = nodes.find(n => n.id === targetId);
            if (!target) return null;

            const isSourceVisible = filteredNodeIds.includes(node.id);
            const isTargetVisible = filteredNodeIds.includes(target.id);
            const isHovered = hoveredNode === node.id || hoveredNode === target.id;

            // Only show edge if at least one end is matching the search, or if search is empty
            const edgeOpacity = (isSourceVisible || isTargetVisible) ? (isHovered ? 1 : 0.4) : 0.05;

            return (
              <line
                key={`${node.id}-${targetId}`}
                x1={`${node.x}%`} y1={`${node.y}%`}
                x2={`${target.x}%`} y2={`${target.y}%`}
                stroke={isHovered ? '#A855F7' : '#2d2d2d'}
                strokeWidth={isHovered ? 1.5 : 0.8}
                strokeOpacity={edgeOpacity}
                className="transition-all duration-700"
                strokeDasharray={isHovered ? 'none' : '6,6'}
              />
            );
          }))}
        </svg>

        <div className="absolute inset-0 w-full h-full max-w-4xl max-h-[600px] m-auto">
          {nodes.map(node => {
            const isVisible = filteredNodeIds.includes(node.id);
            const isHovered = hoveredNode === node.id;

            return (
              <div
                key={node.id}
                className={`absolute cursor-pointer transition-all duration-500 transform -translate-x-1/2 -translate-y-1/2 group z-10 ${isHovered ? 'scale-125' : 'hover:scale-110'
                  } ${isVisible ? 'opacity-100' : 'opacity-10 pointer-events-none'}`}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                <div className={`relative flex items-center justify-center`}>
                  <div className={`w-3 h-3 rounded-full border shadow-lg ${node.type === 'concept' ? 'bg-purple-500 border-purple-300' :
                      node.type === 'data' ? 'bg-blue-500 border-blue-300' :
                        'bg-green-500 border-green-300'
                    } ${isHovered || (searchQuery && isVisible) ? 'animate-pulse scale-150' : ''}`} />
                  <div className={`absolute w-12 h-12 bg-white/5 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity`} />
                </div>

                <div className={`absolute top-6 left-1/2 -translate-x-1/2 px-2 py-1 bg-cerebro-surface/90 border border-cerebro-border rounded text-[10px] font-mono whitespace-nowrap transition-all shadow-xl flex items-center gap-1 ${isHovered || (searchQuery && isVisible) ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
                  }`}>
                  {node.label.toUpperCase()} <span className="text-purple-400 ml-1">{(node.weight * 100).toFixed(0)}%</span>
                  {node.isSimulated && <MockBadge label="S" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. SEMANTIC DRIFT SIDEBAR */}
      <div className="w-80 border-l border-cerebro-border bg-cerebro-surface/30 backdrop-blur-xl p-6 flex flex-col gap-8 z-30 shadow-[-10px_0_30px_rgba(0,0,0,0.5)]">
        <div>
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-cerebro-dim mb-6 flex items-center gap-2">
            <Layers size={14} className="text-purple-400" /> Semantic Health
            <MockBadge label="SIM" />
          </h3>

          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest">
                <span className="text-gray-400">Vector Density</span>
                <span className="text-purple-400">842.1 Gb/s</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500 w-[72%] animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest">
                <span className="text-gray-400">Inference Accuracy</span>
                <span className="text-blue-400">99.8%</span>
              </div>
              <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 w-[99.8%]" />
              </div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-cerebro-dim mb-4 flex items-center gap-2">
            <Network size={14} className="text-blue-400" /> Memetic Drift
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Post-Humanism', value: 85 },
              { label: 'Urban Metabolism', value: 62 },
              { label: 'Neural Equity', value: 41 },
              { label: 'Entropy Mgmt', value: 29 }
            ].map(m => (
              <div key={m.label} className="group cursor-default">
                <div className="flex justify-between items-end mb-1">
                  <span className={`text-[10px] transition-colors uppercase tracking-tighter ${searchQuery && m.label.toLowerCase().includes(searchQuery.toLowerCase()) ? 'text-purple-400 font-bold' : 'text-gray-400'
                    }`}>{m.label}</span>
                  <span className="text-[9px] font-mono text-cerebro-dim">{m.value}%</span>
                </div>
                <div className="flex gap-0.5">
                  {Array.from({ length: 20 }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 w-full rounded-sm transition-all duration-500 ${i < (m.value / 5) ? 'bg-purple-500/50 group-hover:bg-purple-400' : 'bg-white/5'}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-auto">
          <div className="p-4 bg-purple-900/10 border border-purple-500/20 rounded-lg">
            <div className="flex items-center gap-2 text-purple-400 mb-2">
              <Info size={14} />
              <span className="text-[10px] font-bold uppercase tracking-wider">Memory Decay Notice</span>
            </div>
            <p className="text-[10px] text-gray-300 leading-relaxed font-mono">
              Old nodes with low access frequency will be compressed into long-term substrate in 14h 22m.
            </p>
          </div>
        </div>
      </div>

      {/* 4. SEMANTIC QUERY (FILTER) */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-lg px-6 z-40">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-xl blur opacity-25 group-focus-within:opacity-100 transition duration-1000"></div>
          <div className="relative bg-cerebro-surface/90 border border-cerebro-border rounded-xl p-1 flex items-center gap-2 shadow-2xl backdrop-blur-md">
            <div className="p-2 text-cerebro-dim">
              <Search size={18} />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Query semantic connections..."
              className="flex-1 bg-transparent border-none outline-none text-sm py-2 placeholder-gray-600 font-mono text-white"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="px-3 py-1 bg-white/5 hover:bg-white/10 text-cerebro-dim hover:text-white transition-all rounded-lg border border-white/10 text-[10px] font-bold uppercase tracking-widest mr-1"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
};

export default KnowledgeBase;
