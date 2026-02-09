
import React from 'react';
import { ViewMode, MuzaState } from './types';
import { MessageCircle, BrainCircuit, Zap, BookOpen, Terminal, Layers, Server } from 'lucide-react';

interface NavigationProps {
    muzaState: MuzaState;
    onViewChange: (view: ViewMode) => void;
    lang: 'RU' | 'EN';
    newHiveSignal: boolean;
}

const Navigation: React.FC<NavigationProps> = ({ muzaState, onViewChange }) => {
    
    const navItems = [
        { view: ViewMode.UNIFIED_CORE, icon: Layers, label: 'Гиперпоток' },
        { view: ViewMode.NEURAL_STUDIO, icon: BrainCircuit, label: 'Архитектура' },
        { view: ViewMode.API_NEXUS, icon: Server, label: 'API Нексус' },
        { view: ViewMode.CODELAB, icon: Terminal, label: 'Манифестация' },
        { view: ViewMode.EVOLUTION, icon: Zap, label: 'Эволюция' },
        { view: ViewMode.DATA_VAULT, icon: BookOpen, label: 'Хранилище' },
    ];
    
    return (
        <nav className="flex flex-col items-center space-y-4">
            <div className="w-10 h-10 mb-6 flex items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 shadow-lg shadow-cyan-500/20">
                <span className="font-data font-bold text-slate-900 text-lg">M</span>
            </div>
            {navItems.map((item) => {
                const isActive = muzaState.activeView === item.view;
                return (
                    <button
                        key={item.view}
                        onClick={() => onViewChange(item.view)}
                        className={`
                            group relative w-12 h-12 flex items-center justify-center rounded-xl 
                            transition-all duration-500
                            ${isActive 
                                ? 'bg-cyan-500/10 text-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.2)] border border-cyan-500/30' 
                                : 'text-slate-600 hover:bg-white/5 hover:text-slate-300'
                            }
                        `}
                        title={item.label}
                    >
                        <item.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                        <span className="absolute left-16 px-3 py-1.5 bg-slate-900 text-cyan-400 text-[10px] font-data rounded-md border border-cyan-500/20 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none uppercase tracking-widest z-50 shadow-2xl">
                            {item.label}
                        </span>
                    </button>
                );
            })}
        </nav>
    );
};

export default Navigation;
