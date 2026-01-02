
import React, { useEffect, useRef } from 'react';
import { LearningEvent } from '../types';
import { Globe, HardDrive, Cloud, Brain, TrendingUp, Search, Terminal, Zap, Shield, Eye, Book, Users, Cpu } from 'lucide-react';
import MockBadge from './MockBadge';

interface BrainStreamProps {
    events: LearningEvent[];
}

const BrainStream: React.FC<BrainStreamProps> = ({ events }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const sortedEvents = [...events].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    const getFocusDetails = (events: LearningEvent[]) => {
        const latest = events[0];
        if (latest?.tags.includes('CoreIntelligence')) return { label: 'Substrate Optimization', color: 'text-purple-400' };
        if (latest?.tags.includes('Demographics') || latest?.tags.includes('Social')) return { label: 'Societal Flux Analysis', color: 'text-blue-400' };
        if (latest?.tags.includes('Infrastructure')) return { label: 'Urban Metabolism Mapping', color: 'text-orange-400' };
        return { label: 'Heuristic Knowledge Ingestion', color: 'text-cerebro-accent' };
    };

    const currentFocus = getFocusDetails(sortedEvents);

    const getSourceIcon = (event: LearningEvent) => {
        if (event.tags.includes('CoreIntelligence')) return <Cpu size={14} className="text-purple-400" />;
        if (event.tags.includes('Books')) return <Book size={14} className="text-pink-400" />;
        if (event.tags.includes('Demographics')) return <Users size={14} className="text-blue-400" />;
        if (event.tags.includes('Finance') || event.tags.includes('Infrastructure')) return <TrendingUp size={14} className="text-emerald-400" />;

        switch (event.source) {
            case 'Web': return <Globe size={14} className="text-blue-400" />;
            case 'Local': return <HardDrive size={14} className="text-amber-400" />;
            case 'Drive': return <Cloud size={14} className="text-green-400" />;
            default: return <Brain size={14} />;
        }
    };

    return (
        <div className="p-8 max-w-5xl mx-auto w-full">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-cerebro-text mb-1 flex items-center gap-3">
                        <Brain className="text-cerebro-accent" />
                        Autonomous Stream Prime
                    </h2>
                    <p className="text-cerebro-dim font-mono text-sm tracking-tight italic">Intelligence is the convergence of patterns.</p>
                </div>

                <div className="bg-cerebro-surface border border-cerebro-border rounded-lg px-4 py-3 flex items-center gap-4">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-cerebro-dim uppercase font-bold tracking-tighter">Current Strategy</span>
                        <span className={`text-xs ${currentFocus.color} font-mono flex items-center gap-2`}>
                            <Zap size={12} className="animate-pulse" />
                            {currentFocus.label}
                        </span>
                    </div>
                    <div className="h-8 w-px bg-cerebro-border mx-2" />
                    <div className="flex flex-col">
                        <span className="text-[10px] text-cerebro-dim uppercase font-bold tracking-tighter">Core Hash</span>
                        <span className="text-xs text-purple-400 font-mono flex items-center gap-1">
                            <Shield size={10} /> 0xALPHA_CEREBRO
                        </span>
                    </div>
                </div>
            </div>

            <div className="space-y-4" ref={scrollRef}>
                {sortedEvents.map((event) => {
                    const isCore = event.tags.includes('CoreIntelligence');
                    const isSocial = event.tags.includes('Social') || event.tags.includes('Demographics');

                    return (
                        <div
                            key={event.id}
                            className={`group relative bg-cerebro-surface border rounded-lg p-5 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,0,0,0.6)] ${isCore ? 'border-purple-900/40 hover:border-purple-500/50 bg-gradient-to-br from-cerebro-surface to-purple-950/10' :
                                isSocial ? 'border-blue-900/40 hover:border-blue-500/50' :
                                    'border-cerebro-border hover:border-cerebro-dim'
                                }`}
                        >
                            <div className={`absolute left-6 top-16 bottom-[-20px] w-px ${isCore ? 'bg-purple-900/30' : 'bg-cerebro-border'} group-last:hidden`} />

                            <div className="flex gap-4">
                                <div className="flex flex-col items-center gap-2 min-w-[60px]">
                                    <span className="text-xs font-mono text-cerebro-dim">
                                        {event.timestamp.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                                    </span>
                                    <div className="h-full w-1 bg-cerebro-bg rounded-full relative overflow-hidden">
                                        <div
                                            className={`absolute bottom-0 w-full transition-all duration-700 ${isCore ? 'bg-purple-400 group-hover:bg-purple-200' :
                                                isSocial ? 'bg-blue-400 group-hover:bg-blue-300' :
                                                    'bg-cerebro-accent/50 group-hover:bg-cerebro-accent'
                                                }`}
                                            style={{ height: `${event.memoryWeight * 100}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2 flex-wrap">
                                        <span className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-cerebro-bg border text-[10px] font-bold uppercase ${isCore ? 'border-purple-500/30 text-purple-400' :
                                            isSocial ? 'border-blue-500/30 text-blue-400' :
                                                'border-cerebro-border text-gray-400'
                                            }`}>
                                            {getSourceIcon(event)}
                                            {isCore ? 'Neural_Node' : event.source}
                                        </span>

                                        <h3 className={`text-sm font-semibold tracking-tight flex items-center gap-2 ${isCore ? 'text-purple-50' : isSocial ? 'text-blue-50' : 'text-cerebro-text'
                                            }`}>
                                            {event.title}
                                        </h3>
                                    </div>

                                    <p className={`text-sm mb-3 leading-relaxed ${isCore ? 'text-purple-100/70 italic font-mono text-[11px]' :
                                        isSocial ? 'text-blue-100/60' :
                                            'text-gray-400'
                                        }`}>
                                        {event.summary}
                                    </p>

                                    <div className="flex gap-2 items-center flex-wrap">
                                        {event.tags.map(tag => (
                                            <span key={tag} className={`text-[10px] font-mono px-1.5 py-0.5 rounded bg-cerebro-bg border transition-colors cursor-default ${isCore ? 'border-purple-900 text-purple-600 hover:text-purple-400' :
                                                isSocial ? 'border-blue-900 text-blue-600 hover:text-blue-400' :
                                                    'border-cerebro-border text-cerebro-dim hover:text-cerebro-text'
                                                }`}>
                                                #{tag}
                                            </span>
                                        ))}
                                        <div className="ml-auto flex items-center gap-2">
                                            <span className="text-[9px] font-mono text-cerebro-dim uppercase opacity-50">
                                                Vector_Impact: {(event.memoryWeight * 100).toFixed(0)}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}

                {sortedEvents.length === 0 && (
                    <div className="text-center py-20 text-cerebro-dim font-mono">
                        Establishing neural uplink...
                    </div>
                )}
            </div>
        </div>
    );
};

export default BrainStream;
