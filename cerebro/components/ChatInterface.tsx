
import React, { useState, useRef, useEffect } from 'react';
import {
  Send, Bot, User, Loader2, Sparkles, RotateCcw,
  Database, ThumbsUp, ThumbsDown, Info, X, ExternalLink,
  Search, BookOpen, Layers
} from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';
import { getLLMService } from '../services/llm';
import { Message as LLMMessage } from '../services/llm/types';
import { SystemStats, Message, RAGSource } from '../types';
import MockBadge from './MockBadge';
import { ragService } from '../services/ragService';
import { routineService } from '../services/routineService';
import { db } from '../services/db';

interface ChatInterfaceProps {
  systemStats: SystemStats;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ systemStats }) => {
  const messages = useLiveQuery(
    () => db.messages.orderBy('timestamp').toArray(),
    [],
    []
  );

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRagActive, setIsRagActive] = useState(false);
  const [selectedSource, setSelectedSource] = useState<RAGSource | null>(null);
  const [ragError, setRagError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-focus textarea on mount
  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  // Seed initial message if DB is empty
  useEffect(() => {
    const seed = async () => {
      const count = await db.messages.count();
      if (count === 0) {
        await db.messages.add({
          id: 'initial-msg',
          role: 'model',
          text: "Cerebro Prime 가동 중. I am now initialized with the integrated insights of our core panel: Chomsky, Feynman, Hitchens, Pinker, and Russell. My architecture is guided by the Pragmatic Architect persona and optimized by Prompt Engineering specializations. Systemic complexities across cognitive science, physics, philosophy, and software craft are ready for analysis. What challenge shall we tackle first?",
          timestamp: new Date()
        });
      }
    };
    seed();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userText = inputValue;
    const userMsg: Message = {
      id: Math.random().toString(36).substring(7),
      role: 'user',
      text: userText,
      timestamp: new Date()
    };

    await db.messages.add(userMsg);
    setInputValue('');
    setIsLoading(true);
    setRagError(null);

    // Trigger Detection for Cognitive Routine
    const manualMatch = userText.match(/^\/research (.+)/);
    const autoMatch = userText.match(/\b(research|investigate|learn about|deep dive into)\s+(.+)/i);
    const researchTopic = (manualMatch && manualMatch[1]) || (autoMatch && autoMatch[2]);

    if (researchTopic) {
      await handleResearchRoutine(researchTopic);
      return;
    }

    try {
      const llmService = getLLMService(systemStats.activeModel);

      // Phase 4: Robust RAG Orchestration
      setIsRagActive(true);
      let contextBlock = '';
      let sources: RAGSource[] = [];

      try {
        const ragResult = await ragService.getAugmentedContext(userText);
        contextBlock = ragResult.contextBlock;
        sources = ragResult.sources;
      } catch (err) {
        console.error("RAG retrieval failed, proceeding with standard LLM:", err);
        setRagError("Cognitive retrieval temporarily unavailable. Using core knowledge.");
      } finally {
        setIsRagActive(false);
      }

      // Prepare Messages: Load history from DB
      const history = await db.messages.orderBy('timestamp').reverse().limit(10).toArray();

      // Filter out the current message (we will re-add it with augmented context) and the model placeholder
      const historyCtx = history.reverse().filter(m => m.text !== userText && m.text !== '');

      const augmentedUserText = contextBlock
        ? `Use the following context to answer:\n${contextBlock}\n\nQuestion: ${userText}`
        : userText;

      const serviceMessages: LLMMessage[] = [
        ...historyCtx.map(m => ({ role: m.role, text: m.text })),
        { role: 'user', text: augmentedUserText }
      ];

      const modelMsgId = Math.random().toString(36).substring(7);
      await db.messages.add({
        id: modelMsgId,
        role: 'model',
        text: '',
        timestamp: new Date(),
        isStreaming: true,
        sources: sources.length > 0 ? sources : undefined
      });

      let fullText = "";
      await llmService.streamResponse(
        serviceMessages,
        (chunk) => {
          fullText += chunk;
          db.messages.update(modelMsgId, { text: fullText });
        },
        systemStats
      );

      // Final update to mark as not streaming
      await db.messages.update(modelMsgId, { isStreaming: false });

    } catch (error) {
      const errorMsg: Message = {
        id: Math.random().toString(36).substring(7),
        role: 'model',
        text: `Uplink Interrupted: ${error instanceof Error ? error.message : 'Unknown exception'}`,
        timestamp: new Date()
      };
      await db.messages.add(errorMsg);
    } finally {
      setIsLoading(false);
      setIsRagActive(false);
      textareaRef.current?.focus();
    }
  };

  const handleResearchRoutine = async (topic: string) => {
    const researchMsgId = Math.random().toString(36).substring(7);

    // Initialize Research Message
    await db.messages.add({
      id: researchMsgId,
      role: 'model',
      text: `[RESEARCH] Initializing Research Routine for: "${topic}"...`,
      timestamp: new Date(),
      type: 'research',
      isResearching: true
    });

    try {
      const result = await routineService.runResearchRoutine(topic, (progress) => {
        // Update DB with progress
        db.messages.update(researchMsgId, { text: progress });
      });

      // Update with final content
      await db.messages.update(researchMsgId, {
        text: result,
        isResearching: false
      });

    } catch (error) {
      await db.messages.update(researchMsgId, {
        text: `[RESEARCH ERROR] Failed to complete research: ${error instanceof Error ? error.message : 'Unknown error'}`,
        isResearching: false
      });
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleFeedback = (messageId: string, type: 'up' | 'down') => {
    db.messages.update(messageId, { feedback: type });
    console.log(`RAG Feedback for ${messageId}: ${type}`);
  };

  const clearHistory = async () => {
    if (window.confirm("Purge all previous session context?")) {
      await db.messages.clear();
      // No reload needed, useLiveQuery updates automatically
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatMessage = (text: string) => {
    return text.split('\n').map((line, i) => {
      if (!line.trim()) return <div key={i} className="h-2" />;
      const processed = line.replace(/\*\*(.*?)\*\*/g, '<b class="text-purple-400">$1</b>');
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        return (
          <li key={i} className="ml-4 list-disc mb-1"
            dangerouslySetInnerHTML={{ __html: processed.replace(/^[*-]\s+/, '') }} />
        );
      }
      if (/^\d+\.\s/.test(line.trim())) {
        return (
          <li key={i} className="ml-4 list-decimal mb-1"
            dangerouslySetInnerHTML={{ __html: processed.replace(/^\d+\.\s+/, '') }} />
        );
      }
      if (line.startsWith('## ')) {
        return (
          <h2 key={i} className="text-lg font-bold text-purple-300 mt-4 mb-2 border-b border-purple-500/20 pb-1">
            {line.replace('## ', '')}
          </h2>
        );
      }
      return (
        <p key={i} className="mb-3 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: processed }} />
      );
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] max-w-5xl mx-auto w-full p-6 relative">
      {/* Source Detail Modal */}
      {selectedSource && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="bg-cerebro-surface border border-purple-500/30 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-purple-500/20 flex justify-between items-center bg-purple-900/10">
              <div className="flex items-center gap-3">
                <Database size={18} className="text-purple-400" />
                <h3 className="font-mono text-sm uppercase tracking-wider text-purple-200 truncate max-w-[400px]">
                  {selectedSource.title.split('/').pop()}
                </h3>
              </div>
              <button
                onClick={() => setSelectedSource(null)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
              <div className="text-[10px] text-purple-500 uppercase mb-2 font-mono">Retrieved Fragment:</div>
              <div className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap font-sans bg-black/20 p-4 rounded-lg border border-white/5">
                {selectedSource.text}
              </div>
              {selectedSource.score !== undefined && (
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-[10px] text-gray-500 font-mono uppercase">Relevance Score:</span>
                  <span className="text-[10px] text-purple-400 font-mono">{(selectedSource.score * 100).toFixed(1)}%</span>
                </div>
              )}
            </div>
            <div className="p-4 border-t border-purple-500/10 bg-purple-900/5 flex justify-end">
              <button
                onClick={() => setSelectedSource(null)}
                className="px-4 py-2 bg-purple-600/20 hover:bg-purple-600/30 text-purple-200 text-xs font-mono uppercase tracking-widest rounded-lg border border-purple-500/30 transition-all"
              >
                Close Substrate
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-4 px-4">
        <div className="text-[10px] font-mono text-purple-500 uppercase tracking-widest flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
          Substrate Active
          {systemStats.isSimulated && <MockBadge label="SIMULATED CONTEXT" />}
          {isRagActive && (
            <span className="flex items-center gap-2 text-blue-400 ml-4 animate-pulse">
              <Database size={10} className="animate-spin-slow" />
              Cognitive Retrieval Active...
            </span>
          )}
          {ragError && (
            <span className="flex items-center gap-2 text-amber-500/80 ml-4">
              <span className="animate-pulse">⚠️</span>
              {ragError}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-8 pr-4 mb-4 custom-scrollbar">
        {messages.map((msg, idx) => (
          <div key={msg.id} className={`flex gap-5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 shadow-lg ${msg.role === 'model'
              ? msg.type === 'research'
                ? 'bg-blue-950/20 border-blue-500/50 text-blue-400'
                : 'bg-purple-950/20 border-purple-500/50 text-purple-400'
              : 'bg-cerebro-surface border-cerebro-border text-gray-500'
              }`}>
              {msg.role === 'model'
                ? msg.type === 'research' ? <Search size={20} /> : <Bot size={20} />
                : <User size={20} />
              }
            </div>

            <div className={`max-w-[85%] rounded-2xl p-6 border backdrop-blur-md transition-all relative group ${msg.role === 'model'
              ? msg.type === 'research'
                ? 'bg-blue-900/10 border-blue-500/30 text-gray-200 shadow-[0_10px_30px_rgba(30,58,138,0.3)] ring-1 ring-blue-500/20'
                : 'bg-cerebro-surface/90 border-purple-500/20 text-gray-200 shadow-[0_10px_30px_rgba(0,0,0,0.5)]'
              : 'bg-cerebro-border/40 border-cerebro-dim text-white shadow-xl'
              }`}>

              {/* Cognitive Artifact Header */}
              {msg.type === 'research' && (
                <div className="absolute -top-3 left-6 px-3 py-1 bg-blue-600 rounded-full flex items-center gap-2 shadow-lg border border-blue-400/50">
                  <Layers size={12} className="text-white" />
                  <span className="text-[10px] font-bold text-white uppercase tracking-tighter">Cognitive Artifact</span>
                </div>
              )}

              <div className={`text-[10px] font-mono mb-4 flex items-center gap-3 tracking-[0.2em] uppercase ${msg.role === 'model'
                ? msg.type === 'research' ? 'text-blue-400' : 'text-purple-400'
                : 'text-cerebro-dim'
                }`}>
                {msg.role === 'model'
                  ? msg.type === 'research' ? 'RESEARCH_SYNTHESIS' : 'CEREBRO_PRIME_INF'
                  : 'OPERATOR_UNIT'
                }
                {msg.role === 'model' && systemStats.isSimulated && <MockBadge label="SIM" />}
                <span className="opacity-40">{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {(msg.isStreaming || msg.isResearching) && (
                  <span className="ml-auto flex gap-1">
                    <span className={`w-1 h-1 ${msg.type === 'research' ? 'bg-blue-400' : 'bg-purple-400'} animate-bounce`} />
                    <span className={`w-1 h-1 ${msg.type === 'research' ? 'bg-blue-400' : 'bg-purple-400'} animate-bounce delay-75`} />
                    <span className={`w-1 h-1 ${msg.type === 'research' ? 'bg-blue-400' : 'bg-purple-400'} animate-bounce delay-150`} />
                  </span>
                )}
              </div>

              <div className="prose prose-invert prose-sm max-w-none font-sans text-sm md:text-base">
                {msg.isResearching ? (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 text-blue-400 animate-pulse">
                      <BookOpen size={18} />
                      <span className="font-mono text-xs uppercase tracking-widest">{msg.text}</span>
                    </div>
                    <div className="w-full h-1.5 bg-blue-900/30 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 animate-loading-progress" style={{ width: '40%' }} />
                    </div>
                  </div>
                ) : (
                  formatMessage(msg.text)
                )}
              </div>

              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-4 pt-4 border-t border-purple-500/10">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[9px] font-mono text-purple-500/50 uppercase flex items-center gap-1.5">
                      <Database size={8} /> Contextual Synthesis
                    </span>
                    {msg.role === 'model' && !msg.isStreaming && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleFeedback(msg.id, 'up')}
                          className={`p-1 rounded transition-colors ${msg.feedback === 'up' ? 'text-green-400 bg-green-400/10' : 'text-gray-500 hover:text-green-400 hover:bg-green-400/5'}`}
                        >
                          <ThumbsUp size={12} />
                        </button>
                        <button
                          onClick={() => handleFeedback(msg.id, 'down')}
                          className={`p-1 rounded transition-colors ${msg.feedback === 'down' ? 'text-red-400 bg-red-400/10' : 'text-gray-500 hover:text-red-400 hover:bg-red-400/5'}`}
                        >
                          <ThumbsDown size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {msg.sources.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedSource(s)}
                        className="group/source flex items-center gap-1.5 text-[9px] font-mono px-2 py-1 rounded bg-purple-500/5 border border-purple-500/20 text-purple-400/70 hover:bg-purple-500/10 hover:border-purple-500/40 hover:text-purple-300 transition-all"
                      >
                        <span className="truncate max-w-[120px]">{s.title.split('/').pop()}</span>
                        <ExternalLink size={8} className="opacity-0 group-hover/source:opacity-100 transition-opacity" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="relative group mt-4">
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600/10 to-blue-600/10 rounded-2xl blur opacity-25 group-focus-within:opacity-100 transition duration-1000"></div>
        <div className="relative bg-cerebro-surface/90 border border-cerebro-border rounded-2xl p-3 flex flex-col gap-2 shadow-2xl backdrop-blur-xl">
          <div className="flex gap-2 items-end">
            <div className="flex flex-col gap-1 mb-1">
              <button
                title="RAG Status"
                className={`p-2 transition-colors ${isRagActive ? 'text-blue-400' : 'text-cerebro-dim hover:text-purple-400'}`}
              >
                <Sparkles size={20} className={isRagActive ? 'animate-spin' : ''} />
              </button>
              <button
                onClick={clearHistory}
                title="Purge Context"
                className="p-2 text-cerebro-dim hover:text-red-400 transition-opacity opacity-40 hover:opacity-100 transition-colors"
              >
                <RotateCcw size={18} />
              </button>
            </div>
            <textarea
              ref={textareaRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Cerebro to analyze systemic complexities..."
              className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-600 resize-none py-3 font-sans text-sm md:text-base min-h-[44px] max-h-48 custom-scrollbar"
              rows={1}
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !inputValue.trim()}
              className="w-12 h-12 bg-purple-600 text-white rounded-xl hover:bg-purple-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center mb-1 shrink-0"
              aria-label="Send"
            >
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
