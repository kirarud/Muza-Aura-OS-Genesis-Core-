
import React, { useState, useEffect, useRef } from 'react';
import { Terminal as TerminalIcon, ShieldCheck, Globe, Cpu, Command, ChevronRight, Wifi, Search, WifiOff, GitMerge } from 'lucide-react';
import { MuzaState, ExecutorLog } from './types';

interface TerminalConsoleProps {
  muzaState: MuzaState;
  onCommand: (cmd: string) => void;
  logs: ExecutorLog[];
}

const TerminalConsole: React.FC<TerminalConsoleProps> = ({ muzaState, onCommand, logs }) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [logs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    onCommand(input.trim());
    setHistory(prev => [...prev, input]);
    setInput('');
  };
  
  const isOnline = muzaState.network.connectionType === 'NEXUS_TUNNEL';

  return (
    <div className="w-full h-full bg-black/95 rounded-2xl border border-white/10 flex flex-col font-data overflow-hidden shadow-2xl animate-fade-in">
      {/* OS Header */}
      <div className="bg-slate-900/50 px-4 py-2 border-b border-white/5 flex justify-between items-center text-[10px] text-slate-500 uppercase tracking-widest">
        <div className="flex items-center gap-3">
          <TerminalIcon size={12} className="text-cyan-400" />
          <span>Muza_Kernel_Terminal v4.0.1</span>
        </div>
        <div className="flex items-center gap-4">
          {isOnline ? (
            <span className="flex items-center gap-1 text-slate-200"><GitMerge size={10} /> NEXUS_SYNC</span>
          ) : (
            <span className="flex items-center gap-1 text-red-500 animate-pulse"><WifiOff size={10} /> OFFLINE</span>
          )}
          <span className="flex items-center gap-1 text-amber-500"><Globe size={10} /> {muzaState.network.hostname}</span>
        </div>
      </div>

      {/* Output Stream */}
      <div 
        ref={scrollRef}
        className="flex-1 p-6 overflow-y-auto space-y-2 scrollbar-hide"
      >
        <div className="text-cyan-400/60 text-xs mb-4">
          <pre>
{`  __  __ _    _ _____          
 |  \\/  | |  | |__  /   /\\    
 | \\  / | |  | | / /   /  \\   
 | |\\/| | |  | |/ /   / /\\ \\  
 | |  | | |__| / /__ / ____ \\ 
 |_|  |_|\\____/_____/_/    \\_\\ NETWORK_CORE_READY`}
          </pre>
        </div>

        {logs.map((log, i) => (
          <div key={i} className={`flex gap-3 text-xs ${log.type === 'error' ? 'text-red-400' : 'text-slate-300'}`}>
            <span className="text-slate-600">[{new Date().toLocaleTimeString()}]</span>
            <span className="opacity-50 uppercase w-16">{log.type}</span>
            <span className="flex-1 whitespace-pre-wrap">{log.content}</span>
          </div>
        ))}
      </div>

      {/* Input Line */}
      <form onSubmit={handleSubmit} className="p-4 bg-slate-900/20 border-t border-white/5 flex items-center gap-3">
        <ChevronRight size={14} className="text-cyan-400 animate-pulse" />
        <input 
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Введите директиву... (ping, search, parse, status)"
          className="bg-transparent border-none outline-none flex-1 text-cyan-300 text-xs tracking-wider"
        />
        <div className="flex gap-2 opacity-40">
           <Command size={14} />
           <ShieldCheck size={14} />
        </div>
      </form>
    </div>
  );
};

export default TerminalConsole;
