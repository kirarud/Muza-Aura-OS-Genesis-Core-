
import React from 'react';
import { Server, AlertTriangle, CheckCircle, HelpCircle } from 'lucide-react';

interface OllamaStatusIndicatorProps {
    status: 'UNKNOWN' | 'OPERATIONAL' | 'OFFLINE';
    onClick: () => void;
}

const OllamaStatusIndicator: React.FC<OllamaStatusIndicatorProps> = ({ status, onClick }) => {
    const getStatusInfo = () => {
        switch (status) {
            case 'OPERATIONAL':
                return { text: 'ОНЛАЙН', color: 'text-green-400', icon: <CheckCircle size={16} />, animation: '' };
            case 'OFFLINE':
                return { text: 'ОФФЛАЙН', color: 'text-red-400', icon: <AlertTriangle size={16} />, animation: 'animate-pulse' };
            case 'UNKNOWN':
            default:
                return { text: 'ПРОВЕРКА...', color: 'text-slate-400', icon: <HelpCircle size={16} />, animation: 'animate-pulse' };
        }
    };

    const { text, color, icon, animation } = getStatusInfo();

    return (
        <div 
            className={`flex items-center justify-center w-36 h-10 gap-2 rounded-xl p-1.5 border transition-colors cursor-pointer ${status === 'OPERATIONAL' ? 'bg-green-900/40 border-green-500/30' : 'bg-red-900/40 border-red-500/30'} ${animation}`}
            title="Нажмите, чтобы настроить локальное ядро Ollama"
            onClick={onClick}
        >
            <div className={color}>{icon}</div>
            <div className="flex flex-col items-start">
                 <span className="text-[7px] font-bold font-data text-slate-400">КОВЧЕГ</span>
                 <span className={`text-[10px] font-bold font-data ${color}`}>{text}</span>
            </div>
        </div>
    );
};

export default OllamaStatusIndicator;