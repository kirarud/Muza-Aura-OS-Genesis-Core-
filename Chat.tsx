
import React, { useState, useRef, useEffect, memo } from 'react';
import { ChatMessage, ConsciousnessType, EmotionType, GroundingChunk } from './types';
// FIX: Added 'Globe' to imports from lucide-react
import { BrainCircuit, Check, AlertCircle, CheckCircle, Sparkles, Terminal, Copy, Cpu, Search, DatabaseZap, Link as LinkIcon, Activity, Globe } from 'lucide-react';
import { EMOTIONS } from './constants';
import { synthService } from './synthService';

interface MessageItemProps {
    msg: ChatMessage;
    index: number;
    totalMessages: number;
}

const MessageItem = memo(({ msg, index, totalMessages }: MessageItemProps) => {
    return (
        <div 
            className={`group flex items-start gap-4 transition-all duration-700 ${msg.sender === 'USER' ? 'justify-end' : 'justify-start'}`}
            style={{ opacity: Math.max(0.3, 1 - ((totalMessages - 1 - index) * 0.1)) }}
        >
            {msg.sender === 'MUZA' && (
                <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex-shrink-0 flex items-center justify-center">
                    {msg.type === ConsciousnessType.ERROR ? <AlertCircle size={16} className="text-red-400" /> : <Cpu size={16} className="text-cyan-400" />}
                </div>
            )}
            <div className={`relative max-w-[85%] p-4 rounded-2xl backdrop-blur-xl border ${msg.sender === 'USER' ? 'bg-cyan-950/20 border-cyan-500/30' : (msg.type === ConsciousnessType.ERROR ? 'bg-red-950/20 border-red-500/30' : 'bg-slate-900/20 border-white/10 shadow-2xl')}`}>
                <p className={`text-slate-100/90 leading-relaxed ${msg.sender === 'USER' ? 'text-right' : 'text-left'}`}>{msg.text}</p>
                
                {msg.groundingLinks && msg.groundingLinks.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/5 space-y-2">
                    <p className="text-[9px] text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <Search size={10} /> Источники данных:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {msg.groundingLinks.map((link, i) => link.web && (
                        <a 
                          key={i} 
                          href={link.web.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 rounded-lg border border-cyan-500/20 text-[10px] text-cyan-400 transition-all"
                        >
                          <LinkIcon size={10} />
                          {link.web.title || 'Источник'}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
            </div>
        </div>
    );
});

interface ChatProps {
    messages: ChatMessage[];
    onSendMessage: (text: string) => Promise<void>;
    isThinking: boolean;
    activeEmotion: EmotionType;
    apiStatus: 'OPERATIONAL' | 'DEGRADED';
}

const Chat: React.FC<ChatProps> = ({ messages, onSendMessage, isThinking, apiStatus }) => {
    const [input, setInput] = useState('');
    const endRef = useRef<HTMLDivElement>(null);

    useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

    const isDegraded = apiStatus === 'DEGRADED';
    const placeholderText = isThinking
        ? 'СИНХРОНИЗАЦИЯ С НЕКСУСОМ...'
        : isDegraded
        ? 'ЯДРО ПЕРЕГРУЖЕНО... ОЖИДАНИЕ...'
        : 'ЗАПРОС В НЕКСУС...';

    return (
        <div className="flex flex-col h-full w-full relative">
            <div className="flex-1 p-6 space-y-8 overflow-y-auto scrollbar-hide pb-32">
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-slate-500/30">
                        <Globe size={48} className="mb-4 opacity-20 animate-pulse" />
                        <p className="font-data text-xs tracking-[0.5em] uppercase">Global.Network.Established</p>
                    </div>
                )}
                {messages.map((msg, i) => (
                    <MessageItem key={msg.id} msg={msg} index={i} totalMessages={messages.length} />
                ))}
                <div ref={endRef} />
            </div>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4">
                <form 
                  onSubmit={(e) => { e.preventDefault(); if (input.trim() && !isDegraded && !isThinking) { onSendMessage(input); setInput(''); } }} 
                  className={`glass-panel bg-slate-900/40 backdrop-blur-2xl rounded-2xl border shadow-2xl p-2 flex items-center gap-3 transition-all ${isDegraded ? 'border-red-500/50' : 'border-white/10'}`}
                >
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder={placeholderText}
                        disabled={isThinking || isDegraded}
                        className="flex-1 bg-transparent border-none py-3 px-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none font-data disabled:opacity-50"
                    />
                    <button 
                      type="submit" 
                      disabled={isThinking || isDegraded}
                      className="bg-cyan-500/20 hover:bg-cyan-500 text-cyan-400 hover:text-slate-950 w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:bg-slate-700/50 disabled:text-slate-500 disabled:cursor-not-allowed"
                    >
                        <Sparkles size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Chat;
