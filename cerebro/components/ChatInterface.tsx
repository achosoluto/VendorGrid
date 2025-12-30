
import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles, RotateCcw } from 'lucide-react';
import { getLLMService } from '../services/llm';
import { Message as LLMMessage } from '../services/llm/types';
import { SystemStats } from '../types';
import MockBadge from './MockBadge';

interface ChatInterfaceProps {
  systemStats: SystemStats;
}

interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isStreaming?: boolean;
}

const STORAGE_KEY = 'cerebro_prime_history';

const ChatInterface: React.FC<ChatInterfaceProps> = ({ systemStats }) => {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }));
      } catch (e) {
        console.error("Failed to parse chat history", e);
      }
    }
    return [
      {
        role: 'model',
        text: "Cerebro Prime 가동 중. I am now initialized with the integrated insights of our core panel: Chomsky, Feynman, Hitchens, Pinker, and Russell. My architecture is guided by the Pragmatic Architect persona and optimized by Prompt Engineering specializations. Systemic complexities across cognitive science, physics, philosophy, and software craft are ready for analysis. What challenge shall we tackle first?",
        timestamp: new Date()
      }
    ];
  });

  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMsg: Message = { role: 'user', text: inputValue, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const llmService = getLLMService(systemStats.activeModel);
      
      const serviceMessages: LLMMessage[] = [...messages, userMsg].map(m => ({
        role: m.role,
        text: m.text
      }));

      setMessages(prev => [...prev, {
        role: 'model',
        text: '',
        timestamp: new Date(),
        isStreaming: true
      }]);

      let fullText = "";
      await llmService.streamResponse(
        serviceMessages,
        (chunk) => {
          fullText += chunk;
          setMessages(prev => {
            const newMsgs = [...prev];
            const lastIdx = newMsgs.length - 1;
            newMsgs[lastIdx] = { ...newMsgs[lastIdx], text: fullText };
            return newMsgs;
          });
        },
        systemStats
      );

      setMessages(prev => {
        const newMsgs = [...prev];
        const lastIdx = newMsgs.length - 1;
        newMsgs[lastIdx] = { ...newMsgs[lastIdx], isStreaming: false };
        return newMsgs;
      });

    } catch (error) {
      const errorMsg: Message = { 
        role: 'model', 
        text: `Uplink Interrupted: ${error instanceof Error ? error.message : 'Unknown exception'}`, 
        timestamp: new Date() 
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearHistory = () => {
    if (window.confirm("Purge all previous session context?")) {
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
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

      // Inline formatting: Bold
      const processed = line.replace(/\*\*(.*?)\*\*/g, '<b class="text-purple-400">$1</b>');

      // List items
      if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
        return (
          <li key={i} className="ml-4 list-disc mb-1" 
              dangerouslySetInnerHTML={{ __html: processed.replace(/^[*-]\s+/, '') }} />
        );
      }

      // Numbered lists
      if (/^\d+\.\s/.test(line.trim())) {
        return (
          <li key={i} className="ml-4 list-decimal mb-1" 
              dangerouslySetInnerHTML={{ __html: processed.replace(/^\d+\.\s+/, '') }} />
        );
      }

      // Default paragraph
      return (
        <p key={i} className="mb-3 leading-relaxed" 
           dangerouslySetInnerHTML={{ __html: processed }} />
        );
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-64px)] max-w-5xl mx-auto w-full p-6">
      <div className="flex justify-between items-center mb-4 px-4">
        <div className="text-[10px] font-mono text-purple-500 uppercase tracking-widest flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
          Substrate Active
          {systemStats.isSimulated && <MockBadge label="SIMULATED CONTEXT" />}
        </div>
        <button
          onClick={clearHistory}
          className="text-[10px] font-mono text-gray-500 hover:text-red-400 transition-colors uppercase tracking-widest flex items-center gap-1"
        >
          <RotateCcw size={10} /> Purge Context
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-8 pr-4 mb-4 custom-scrollbar">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 shadow-lg ${msg.role === 'model'
                ? 'bg-purple-950/20 border-purple-500/50 text-purple-400'
                : 'bg-cerebro-surface border-cerebro-border text-gray-500'
              }`}>
              {msg.role === 'model' ? <Bot size={20} /> : <User size={20} />}
            </div>

            <div className={`max-w-[85%] rounded-2xl p-6 border backdrop-blur-md transition-all relative ${msg.role === 'model'
                ? 'bg-cerebro-surface/90 border-purple-500/20 text-gray-200 shadow-[0_10px_30px_rgba(0,0,0,0.5)]'
                : 'bg-cerebro-border/40 border-cerebro-dim text-white shadow-xl'
              }`}>
              <div className={`text-[10px] font-mono mb-4 flex items-center gap-3 tracking-[0.2em] uppercase ${msg.role === 'model' ? 'text-purple-400' : 'text-cerebro-dim'
                }`}>
                {msg.role === 'model' ? 'CEREBRO_PRIME_INF' : 'OPERATOR_UNIT'}
                {msg.role === 'model' && systemStats.isSimulated && <MockBadge label="SIM" />}
                <span className="opacity-40">{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {msg.isStreaming && <span className="ml-auto flex gap-1"><span className="w-1 h-1 bg-purple-400 animate-bounce" /><span className="w-1 h-1 bg-purple-400 animate-bounce delay-75" /><span className="w-1 h-1 bg-purple-400 animate-bounce delay-150" /></span>}
              </div>
              <div className="prose prose-invert prose-sm max-w-none font-sans text-sm md:text-base">
                {formatMessage(msg.text)}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="relative group mt-4">
        <div className="absolute -inset-1 bg-gradient-to-r from-purple-600/10 to-blue-600/10 rounded-2xl blur opacity-25 group-focus-within:opacity-100 transition duration-1000"></div>
        <div className="relative bg-cerebro-surface/90 border border-cerebro-border rounded-2xl p-3 flex flex-col gap-2 shadow-2xl backdrop-blur-xl">
          <div className="flex gap-2 items-end">
            <button className="p-2 mb-1 text-cerebro-dim hover:text-purple-400 transition-colors">
              <Sparkles size={20} />
            </button>
            <textarea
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
              className="px-5 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg flex items-center justify-center gap-2 font-bold text-xs uppercase tracking-[0.15em] mb-1"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <>Analyze <Send size={16} /></>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
