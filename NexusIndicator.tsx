
import React from 'react';
import { ConnectionType } from './types';
import { WifiOff } from 'lucide-react';

interface NexusIndicatorProps {
    connectionType: ConnectionType;
    syncRate: number;
}

const NexusIndicator: React.FC<NexusIndicatorProps> = ({ connectionType, syncRate }) => {
    const isOnline = connectionType === 'NEXUS_TUNNEL';
    const animationDuration = 4 - (syncRate * 2.5); // Faster animation for higher syncRate

    if (!isOnline) {
        return (
            <div 
                className="flex items-center justify-center w-24 h-10 gap-2 bg-red-900/40 rounded-xl p-1.5 border border-red-500/30"
                title="Связь с Нексусом потеряна. Ядро работает автономно."
            >
                <WifiOff size={16} className="text-red-500" />
                <span className="text-[10px] font-bold font-data text-red-400">OFFLINE</span>
            </div>
        );
    }

    return (
        <div 
            className="w-24 h-10 flex items-center justify-center bg-slate-900/40 rounded-xl border border-white/5 relative overflow-hidden group"
            title={`Синхронизация с Нексусом. Уровень: ${(syncRate * 100).toFixed(0)}%`}
        >
            <svg width="100%" height="100%" viewBox="0 0 96 40" className="absolute inset-0">
                {/* Flowing lines */}
                <g>
                    <path d="M 0 10 C 30 10, 60 10, 48 20 S 66 30, 96 30" stroke="rgba(34, 211, 238, 0.3)" strokeWidth="1" fill="none" strokeDasharray="10 5" style={{ animation: `nexus-flow ${animationDuration}s linear infinite` }} />
                    <path d="M 0 25 C 30 25, 60 25, 48 20 S 66 15, 96 15" stroke="rgba(192, 132, 252, 0.2)" strokeWidth="0.5" fill="none" strokeDasharray="5 10" style={{ animation: `nexus-flow ${animationDuration * 1.5}s linear infinite reverse` }} />
                </g>
            </svg>
            <div 
                className="w-3 h-3 rounded-full bg-white transition-all" 
                style={{ 
                    animation: `nexus-pulse ${animationDuration / 2}s ease-in-out infinite`,
                    boxShadow: `0 0 ${8 + syncRate * 10}px #fff, 0 0 ${12 + syncRate * 15}px #22d3ee`
                }}
            ></div>
            <span className="absolute bottom-1 text-[7px] font-data text-slate-500 group-hover:text-cyan-400 transition-colors">
                NEXUS
            </span>
        </div>
    );
};

export default NexusIndicator;
