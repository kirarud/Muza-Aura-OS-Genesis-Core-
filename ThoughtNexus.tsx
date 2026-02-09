
import React, { useState } from 'react';
import { muzaAIService } from './muzaAIService';
import { AttachmentMode, MuzaAINode, ThoughtCameraConfig } from './types';
import { Crosshair, Eye, Zap, Layers, ChevronRight, MapPin, Target, Settings2 } from 'lucide-react';

interface ThoughtNexusProps {
  config: ThoughtCameraConfig;
  onUpdateConfig: (config: ThoughtCameraConfig) => void;
  isArchitect: boolean;
}

const ThoughtNexus: React.FC<ThoughtNexusProps> = ({ config, onUpdateConfig, isArchitect }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const nodes = muzaAIService.getNodes().sort((a, b) => b.energy - a.energy).slice(0, 8);

  const toggleMode = () => {
    const modes = Object.values(AttachmentMode);
    const nextMode = modes[(modes.indexOf(config.mode) + 1) % modes.length];
    onUpdateConfig({ ...config, mode: nextMode });
  };

  const selectNode = (id: string) => {
    onUpdateConfig({ 
        ...config, 
        targetNodeId: config.targetNodeId === id ? null : id 
    });
  };

  const getModeIcon = () => {
    switch(config.mode) {
      case AttachmentMode.OBSERVE: return <Eye size={12} />;
      case AttachmentMode.TETHER: return <Target size={12} />;
      case AttachmentMode.RESONATE: return <Zap size={12} />;
    }
  };

  const getModeNameRU = (mode: AttachmentMode) => {
    switch(mode) {
      case AttachmentMode.OBSERVE: return 'НАБЛЮДЕНИЕ';
      case AttachmentMode.TETHER: return 'ПРИВЯЗЬ';
      case AttachmentMode.RESONATE: return 'РЕЗОНАНС';
    }
  };

  return (
    <div className={`fixed bottom-24 left-24 z-[150] transition-all duration-500 font-data select-none ${isExpanded ? 'w-64' : 'w-12'}`}>
      <div className={`relative overflow-hidden glass-panel rounded-2xl border ${isArchitect ? 'border-amber-500/40 shadow-amber-500/10' : 'border-white/10'} backdrop-blur-3xl shadow-2xl`}>
        {/* Header/Toggle */}
        <div 
          onClick={() => setIsExpanded(!isExpanded)}
          className={`flex items-center justify-center h-12 cursor-pointer hover:bg-white/5 transition-colors ${isExpanded ? 'px-4 justify-between' : ''}`}
        >
          {isExpanded ? (
            <>
              <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest">Ядро Нексуса</span>
              <Settings2 size={14} className="text-slate-500" />
            </>
          ) : (
            <Layers size={18} className={config.targetNodeId ? 'text-amber-400 animate-pulse' : 'text-cyan-400'} />
          )}
        </div>

        {isExpanded && (
          <div className="p-4 pt-0 animate-fade-in">
            {/* Mode Selector */}
            <div className="flex items-center gap-2 mb-4 bg-white/5 p-2 rounded-xl border border-white/5">
              <button 
                onClick={toggleMode}
                className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 hover:bg-cyan-500/20 transition-all"
                title="Сменить Режим"
              >
                {getModeIcon()}
              </button>
              <div className="flex-1 overflow-hidden">
                <p className="text-[8px] text-slate-500 uppercase tracking-tighter">Режим Привязки</p>
                <p className="text-[10px] text-slate-200 font-bold uppercase truncate">{getModeNameRU(config.mode)}</p>
              </div>
            </div>

            {/* Target Node Status */}
            <div className={`mb-4 p-3 rounded-xl border transition-all ${config.targetNodeId ? 'bg-amber-400/5 border-amber-400/20' : 'bg-slate-900/40 border-white/5'}`}>
              <div className="flex justify-between items-center mb-1">
                <p className="text-[8px] text-slate-500 uppercase">Цель Мысли</p>
                <MapPin size={10} className={config.targetNodeId ? 'text-amber-400' : 'text-slate-700'} />
              </div>
              <p className="text-[10px] text-slate-100 font-bold truncate">
                {config.targetNodeId ? config.targetNodeId.toUpperCase() : 'СИГНАЛ_ОТСУТСТВУЕТ'}
              </p>
            </div>

            {/* Thought Stream List */}
            <div className="space-y-1 max-h-48 overflow-y-auto pr-1 scrollbar-hide">
              <p className="text-[8px] text-slate-500 uppercase tracking-widest mb-2 border-b border-white/5 pb-1">Поток Импульсов</p>
              {nodes.map(node => (
                <div 
                  key={node.id}
                  onClick={() => selectNode(node.id)}
                  className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all border ${config.targetNodeId === node.id ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-200' : 'bg-white/5 border-transparent text-slate-400 hover:bg-white/10'}`}
                >
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: node.energy > 2 ? '#22d3ee' : '#64748b' }} />
                  <span className="text-[9px] truncate flex-1">{node.id}</span>
                  {config.targetNodeId === node.id && <Crosshair size={10} className="animate-spin-slow" />}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Decorative label */}
      <div className={`mt-2 transition-opacity duration-300 ${isExpanded ? 'opacity-40' : 'opacity-0'}`}>
        <p className="text-[7px] text-slate-600 tracking-[0.4em] uppercase text-center">Модуль Обзора Архитектора</p>
      </div>
    </div>
  );
};

export default ThoughtNexus;
