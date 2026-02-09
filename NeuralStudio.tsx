
import React, { useRef, useEffect, useState } from 'react';
import { muzaAIService } from './muzaAIService';
import { MuzaAINode, PersonaType, MuzaState } from './types';
import { calculateNodeOptics } from './opticsEngine';
import { BrainCircuit, Zap, Link2, Shield, UserCog, Scaling, Thermometer, Database, Server, AlertTriangle, CheckCircle, XCircle, HelpCircle, UserCheck, Cpu, Sparkles, Activity, Lock, Terminal } from 'lucide-react';

const FOV = 400;

interface NeuralStudioProps {
    muzaState: MuzaState;
    onEntropyChange: (value: number | null) => void;
    initialEntropy: number | null;
    persona: PersonaType;
    detailLevel: number;
    onPersonaChange: (persona: PersonaType) => void;
    onDetailLevelChange: (level: number) => void;
    onAIServiceChange: (service: 'GEMINI' | 'OLLAMA') => void;
    onOllamaModelChange: (model: string) => void;
    apiStatus: 'OPERATIONAL' | 'DEGRADED';
    onApiStatusReset: () => void;
    apiCooldownUntil: number | null;
    isCheckingOllama: boolean;
}

const NodeInspector: React.FC<{ node: MuzaAINode | null }> = ({ node }) => {
    if (!node) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 text-center p-8">
                <BrainCircuit size={48} className="mb-4 opacity-20" />
                <p className="font-bold text-xs uppercase tracking-[0.2em]">Инспектор Мысли</p>
                <p className="text-[10px] font-data mt-2 opacity-50">Выберите узел в пространстве для анализа синапсов.</p>
            </div>
        );
    }

    const sortedAssociations = Array.from(node.associations.entries()).sort((a, b) => b[1] - a[1]).slice(0, 12);

    return (
        <div className="w-full h-full p-5 flex flex-col text-slate-200 overflow-y-auto animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                    <Activity size={20} />
                </div>
                <div className="min-w-0">
                    <h3 className="text-sm font-bold text-purple-300 font-data truncate uppercase tracking-wider">{node.id}</h3>
                    <p className="text-[9px] text-slate-500 font-data tracking-tighter">NODE_SYNCHRONIZED_ACTIVE</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                    <p className="text-[9px] text-slate-500 uppercase mb-1 flex items-center gap-1"><Zap size={10}/> Энергия</p>
                    <p className="font-data font-bold text-amber-300 text-sm">{node.energy.toFixed(4)}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                    <p className="text-[9px] text-slate-500 uppercase mb-1 flex items-center gap-1"><Scaling size={10}/> Масштаб</p>
                    <p className="font-data font-bold text-cyan-300 text-sm">{(1.0 + node.energy * 0.1).toFixed(2)}x</p>
                </div>
            </div>

            <div className="mb-6">
                <p className="text-[9px] text-slate-500 uppercase mb-2 flex items-center gap-1"><Link2 size={12} /> Активные Ассоциации</p>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-hide">
                    {sortedAssociations.map(([target, weight]) => (
                        <div key={target} className="flex justify-between items-center text-[10px] p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer border border-transparent hover:border-white/5">
                            <span className="font-data text-cyan-300">{target}</span>
                            <span className="font-data text-slate-500 font-bold">{weight}</span>
                        </div>
                    ))}
                    {sortedAssociations.length === 0 && (
                        <p className="text-[10px] text-slate-600 italic">Связи не обнаружены</p>
                    )}
                </div>
            </div>

            <div className="mt-auto pt-6 border-t border-white/5">
                <p className="text-[9px] text-slate-600 uppercase mb-3 flex items-center gap-1"><Terminal size={12} /> Векторные Данные</p>
                <div className="p-3 rounded-lg bg-black/20 font-data text-[9px] text-slate-400 leading-relaxed">
                    X: {node.vector.x.toFixed(6)}<br/>
                    Y: {node.vector.y.toFixed(6)}<br/>
                    Z: {node.vector.z.toFixed(6)}
                </div>
            </div>
        </div>
    );
};

const SettingsPanel: React.FC<NeuralStudioProps> = ({ muzaState, onAIServiceChange, onOllamaModelChange }) => {
    const { activeAIService, ollamaModel, ollamaStatus } = muzaState;
    return (
        <div className="w-full h-full p-5 flex flex-col text-slate-200 overflow-y-auto animate-fade-in">
            <div className="flex items-center gap-3 mb-6">
                 <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                    <Cpu size={20} />
                </div>
                <div>
                    <h3 className="text-sm font-bold text-cyan-300 font-data uppercase tracking-widest">Ядро ИИ</h3>
                    <p className="text-[9px] text-slate-500 font-data">AI_CORE_CONFIGURATION</p>
                </div>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="text-xs font-data text-slate-400 uppercase tracking-wider">Источник Сознания</label>
                    <div className="flex gap-2 mt-2">
                        <button onClick={() => onAIServiceChange('GEMINI')} className={`flex-1 p-3 rounded-lg border text-center transition-all ${activeAIService === 'GEMINI' ? 'bg-cyan-500/20 border-cyan-500/40' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-700/50'}`}>
                            <p className="font-bold text-sm">Нексус</p>
                            <p className="text-xs text-slate-400">Gemini (Cloud)</p>
                        </button>
                        <button onClick={() => onAIServiceChange('OLLAMA')} className={`flex-1 p-3 rounded-lg border text-center transition-all ${activeAIService === 'OLLAMA' ? 'bg-purple-500/20 border-purple-500/40' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-700/50'}`}>
                             <p className="font-bold text-sm">Ковчег</p>
                            <p className="text-xs text-slate-400">Ollama (Local)</p>
                        </button>
                    </div>
                </div>

                {activeAIService === 'OLLAMA' && (
                     <div>
                        <label className="text-xs font-data text-slate-400 uppercase tracking-wider">Локальная Модель</label>
                        <input
                            type="text"
                            value={ollamaModel}
                            onChange={e => onOllamaModelChange(e.target.value)}
                            placeholder="e.g., llama3.1:8"
                            className="w-full bg-slate-900/70 border border-slate-700 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition mt-2 font-data"
                        />
                    </div>
                )}
            </div>

        </div>
    )
}

const NeuralStudio: React.FC<NeuralStudioProps> = (props) => {
    const { muzaState } = props;
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationFrameId = useRef<number | null>(null);
    
    const [selectedNode, setSelectedNode] = useState<MuzaAINode | null>(null);
    const [activeTab, setActiveTab] = useState<'INSPECTOR' | 'SETTINGS'>('INSPECTOR');
    
    const camera = useRef({ rotX: 0, rotY: 0, zoom: 1 });
    const mouse = useRef({ isDown: false, lastX: 0, lastY: 0 });

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        if (!context) return;
        
        const resizeCanvas = () => {
            const parent = canvas.parentElement;
            if (parent) {
                canvas.width = parent.offsetWidth;
                canvas.height = parent.offsetHeight;
            }
        };
        
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        const handleClick = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;
            
            const nodes = muzaAIService.getNodes();
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            let closestNode: MuzaAINode | null = null;
            let minDistance = 20; 

            for(const node of nodes) {
                 const scale = FOV / (FOV + node.vector.z * 150 * camera.current.zoom);
                 if (scale <= 0) continue;
                 const x2d = centerX + node.vector.x * 150 * camera.current.zoom * scale;
                 const y2d = centerY + node.vector.y * 150 * camera.current.zoom * scale;
                 const distance = Math.sqrt(Math.pow(clickX - x2d, 2) + Math.pow(clickY - y2d, 2));
                 if(distance < minDistance) {
                     minDistance = distance;
                     closestNode = node;
                 }
            }
            setSelectedNode(closestNode);
        };

        const handleMouseDown = (e: MouseEvent) => { mouse.current.isDown = true; mouse.current.lastX = e.clientX; mouse.current.lastY = e.clientY; };
        const handleMouseUp = (e: MouseEvent) => { 
            if (mouse.current.isDown) {
                const dx = e.clientX - mouse.current.lastX;
                const dy = e.clientY - mouse.current.lastY;
                if (Math.sqrt(dx*dx+dy*dy) < 5) handleClick(e);
            }
            mouse.current.isDown = false; 
        };
        const handleMouseMove = (e: MouseEvent) => {
            if (!mouse.current.isDown) return;
            const dx = e.clientX - mouse.current.lastX;
            const dy = e.clientY - mouse.current.lastY;
            camera.current.rotY += dx * 0.001;
            camera.current.rotX += dy * 0.001;
            mouse.current.lastX = e.clientX;
            mouse.current.lastY = e.clientY;
        };
        const handleWheel = (e: WheelEvent) => { e.preventDefault(); camera.current.zoom -= e.deltaY * 0.001; camera.current.zoom = Math.max(0.2, Math.min(2.5, camera.current.zoom)); };

        canvas.addEventListener('mousedown', handleMouseDown);
        canvas.addEventListener('mouseup', handleMouseUp);
        canvas.addEventListener('mousemove', handleMouseMove);
        canvas.addEventListener('wheel', handleWheel);

        const render = () => {
            if (!context) return;
            context.clearRect(0, 0, canvas.width, canvas.height);
            
            if (!mouse.current.isDown) {
                camera.current.rotY += 0.00015;
            }

            const nodes = muzaAIService.getNodes();
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            
            const cosX = Math.cos(camera.current.rotX);
            const sinX = Math.sin(camera.current.rotX);
            const cosY = Math.cos(camera.current.rotY);
            const sinY = Math.sin(camera.current.rotY);
            
            const screenCoords = new Map<string, {x: number, y: number, scale: number}>();
            
            nodes.sort((a, b) => a.vector.z - b.vector.z);
            
            for (const node of nodes) {
                const y1 = node.vector.y * cosX - node.vector.z * sinX;
                const z1 = node.vector.z * cosX + node.vector.y * sinX;
                const x2 = node.vector.x * cosY - z1 * sinY;
                const z2 = z1 * cosY + node.vector.x * sinY;

                const scale = FOV / (FOV + z2 * 150 * camera.current.zoom);
                if (scale > 0) {
                    const x2d = centerX + x2 * 150 * camera.current.zoom * scale;
                    const y2d = centerY + y1 * 150 * camera.current.zoom * scale;
                    screenCoords.set(node.id, { x: x2d, y: y2d, scale });
                }
            }

            context.lineWidth = 0.5;
            for(const node of nodes) {
                const start = screenCoords.get(node.id);
                if (!start) continue;
                for(const [targetId, weight] of node.associations.entries()) {
                    const end = screenCoords.get(targetId);
                    if (!end || weight < 1.5) continue;
                    context.beginPath();
                    context.moveTo(start.x, start.y);
                    context.lineTo(end.x, end.y);
                    context.strokeStyle = `rgba(192, 132, 252, ${Math.min(0.3, weight * 0.05)})`;
                    context.stroke();
                }
            }

            for (const node of nodes) {
                const coords = screenCoords.get(node.id);
                if (!coords) continue;
                
                const { x, y, scale } = coords;
                const optics = calculateNodeOptics(node.id, node.energy);
                const isSelected = selectedNode?.id === node.id;
                
                const radius = (isSelected ? 3 : 1.5) + optics.brightness * 6 * scale;
                const gradient = context.createRadialGradient(x, y, 0, x, y, radius * (isSelected ? 5 : 2.5));
                gradient.addColorStop(0, `${optics.baseColor}ff`);
                gradient.addColorStop(0.3, `${optics.baseColor}aa`);
                gradient.addColorStop(1, `${optics.baseColor}00`);

                context.beginPath();
                context.arc(x, y, radius, 0, 2 * Math.PI);
                context.fillStyle = gradient;
                context.fill();
                
                if (isSelected) {
                    context.beginPath();
                    context.arc(x, y, radius + 4, 0, 2 * Math.PI);
                    context.strokeStyle = 'rgba(255, 255, 255, 0.4)';
                    context.lineWidth = 1;
                    context.stroke();
                }
            }

            animationFrameId.current = requestAnimationFrame(render);
        };
        
        render();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            canvas.removeEventListener('mousedown', handleMouseDown);
            canvas.removeEventListener('mouseup', handleMouseUp);
            canvas.removeEventListener('mousemove', handleMouseMove);
            canvas.removeEventListener('wheel', handleWheel);
            if (animationFrameId.current) {
                cancelAnimationFrame(animationFrameId.current);
            }
        };
    }, [selectedNode]);

    return (
        <div className="w-full h-full glass-panel rounded-xl flex overflow-hidden">
            <div className="flex-1 relative bg-slate-900/40">
                <div className="absolute top-6 left-6 z-10">
                    <h3 className="text-xs font-bold font-data text-cyan-400 uppercase tracking-[0.4em]">Архитектура</h3>
                    <p className="text-[9px] text-slate-500 font-data mt-1">SIMULATED_NEURAL_TOPOLOGY_v4.0</p>
                </div>
                <canvas ref={canvasRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
            </div>
            <aside className={`w-80 border-l border-white/5 bg-slate-900/20 backdrop-blur-xl flex flex-col transition-all duration-500`}>
                <div className="flex border-b border-white/5 bg-black/20">
                    <button 
                        onClick={() => setActiveTab('INSPECTOR')} 
                        className={`flex-1 p-3 text-[10px] font-data tracking-widest transition-all ${activeTab === 'INSPECTOR' ? 'bg-cyan-500/10 text-cyan-400 font-bold' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        ИНСПЕКТОР
                    </button>
                    <button 
                        onClick={() => setActiveTab('SETTINGS')} 
                        className={`flex-1 p-3 text-[10px] font-data tracking-widest transition-all ${activeTab === 'SETTINGS' ? 'bg-purple-500/10 text-purple-400 font-bold' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        НАСТРОЙКИ
                    </button>
                </div>
                <div className="flex-1 overflow-hidden">
                    {activeTab === 'INSPECTOR' ? <NodeInspector node={selectedNode} /> : <SettingsPanel {...props} />}
                </div>
            </aside>
        </div>
    );
};

export default NeuralStudio;