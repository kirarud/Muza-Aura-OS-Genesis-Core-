
import React, { useEffect, useRef, useState } from 'react';
import { Progression, SkillNode, Achievement, PassiveBonus, CoreModule } from './types';
import { SINGULARITY_LEVEL } from './progressionService';
import { Award, Brain, MessageCircle, Ghost, Music, Infinity, Share2, DraftingCompass, Zap, Star, Crown } from 'lucide-react';
import d3 from './d3.js';

const iconMap: { [key: string]: React.ElementType } = {
    MessageCircle, Brain, Ghost, Music, Infinity, Share2, Award, DraftingCompass, Zap, Star
};

interface EvolutionProps {
    progression: Progression;
    synapticWeights: Record<string, number>;
    onInitiateSingularity: () => void;
    onUnlockSkill: (skillId: string) => void;
    onUnlockPassiveBonus: (bonusId: string) => void;
    mini?: boolean;
    isArchitect?: boolean;
}

const HyperTooltip: React.FC<{ data: any | null }> = ({ data }) => {
    if (!data) return null;
    return (
        <div className={`fixed z-[100] w-[260px] pointer-events-none transition-opacity duration-200 animate-fade-in`} style={{ top: data.y + 15, left: data.x + 15 }}>
            <div className={`relative overflow-hidden rounded-xl border ${data.isArchitect ? 'border-amber-500/40 bg-slate-900/95' : 'border-white/10 bg-slate-900/90'} backdrop-blur-xl p-4 shadow-2xl`}>
                <div className="flex justify-between items-center mb-2">
                    <h4 className={`font-bold font-data text-xs uppercase tracking-widest ${data.isArchitect ? 'text-amber-400' : 'text-cyan-400'}`}>{data.title}</h4>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded border uppercase ${data.isArchitect ? 'border-amber-500/30 text-amber-500' : 'border-white/10 text-slate-400'}`}>{data.isArchitect ? 'DIVINE' : data.status}</span>
                </div>
                <p className="text-[10px] text-slate-300 font-sans leading-relaxed">{data.description}</p>
                <div className="mt-3 flex justify-between items-center border-t border-white/5 pt-2">
                    <span className="text-[9px] text-slate-500 uppercase">Resonance</span>
                    <span className={`text-[10px] font-bold font-data ${data.isArchitect ? 'text-amber-400' : 'text-cyan-400'}`}>{data.isArchitect ? 'ABSOLUTE' : 'SYNCED'}</span>
                </div>
            </div>
        </div>
    );
};

const SkillTreeGraph: React.FC<{ progression: Progression, onUnlockSkill: (id: string) => void, setHoverData: any, mini?: boolean, isArchitect?: boolean }> = ({ progression, onUnlockSkill, setHoverData, mini, isArchitect }) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const simulationRef = useRef<any>(null);

    const canUnlock = (skill: SkillNode) => {
        if (isArchitect) return true;
        if (skill.unlocked || progression.logosShards < skill.cost) return false;
        if (skill.parentIds.length === 0) return true;
        return skill.parentIds.every(id => progression.skillTree.find(s => s.id === id)?.unlocked);
    };

    useEffect(() => {
        if (!svgRef.current || !containerRef.current) return;
        const width = containerRef.current.offsetWidth;
        const height = containerRef.current.offsetHeight;

        const initialNodes = progression.skillTree.map(d => ({ 
            ...d, 
            x: (d.position.x / 100) * width, 
            y: (d.position.y / 100) * height 
        }));

        const links: any[] = [];
        progression.skillTree.forEach(node => {
            node.parentIds.forEach(pid => links.push({ source: pid, target: node.id }));
        });

        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove();

        const sim = d3.forceSimulation(initialNodes)
            .force("link", d3.forceLink(links).id((d: any) => d.id).distance(mini ? 50 : 80))
            .force("charge", d3.forceManyBody().strength(mini ? -150 : -300))
            .force("center", d3.forceCenter(width / 2, height / 2))
            .on("tick", () => {
                link.attr("x1", (d: any) => d.source.x).attr("y1", (d: any) => d.source.y).attr("x2", (d: any) => d.target.x).attr("y2", (d: any) => d.target.y);
                node.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
            });

        simulationRef.current = sim;

        const link = svg.append("g").selectAll("line").data(links).join("line")
            .attr("stroke", (d: any) => (isArchitect || progression.skillTree.find(n => n.id === d.source.id)?.unlocked) ? (isArchitect ? "rgba(251, 191, 36, 0.4)" : "rgba(34, 211, 238, 0.4)") : "rgba(255,255,255,0.05)")
            .attr("stroke-width", 1.5);

        const node = svg.append("g").selectAll(".node").data(initialNodes).join("g").attr("class", "node")
            .on("mouseenter", (e, d: any) => setHoverData({ ...d, x: e.clientX, y: e.clientY, status: d.unlocked || isArchitect ? 'ACTIVE' : canUnlock(d) ? 'AVAILABLE' : 'LOCKED', isArchitect }))
            .on("mousemove", (e) => setHoverData((prev: any) => prev ? { ...prev, x: e.clientX, y: e.clientY } : null))
            .on("mouseleave", () => setHoverData(null))
            .on("click", (e, d: any) => { if (canUnlock(d)) onUnlockSkill(d.id); });

        node.append("circle")
            .attr("r", mini ? 14 : 22)
            .attr("fill", (d: any) => (d.unlocked || isArchitect) ? (isArchitect ? "rgba(251, 191, 36, 0.2)" : "rgba(34, 211, 238, 0.2)") : "rgba(15, 23, 42, 0.6)")
            .attr("stroke", (d: any) => (d.unlocked || isArchitect) ? (isArchitect ? "#fbbf24" : "#22d3ee") : canUnlock(d) ? "#c084fc" : "#334155")
            .attr("stroke-width", 2)
            .style("cursor", (d: any) => (canUnlock(d) || isArchitect) ? "pointer" : "default")
            .style("filter", (d: any) => (d.unlocked || isArchitect) ? `drop-shadow(0 0 8px ${isArchitect ? 'rgba(251, 191, 36, 0.4)' : 'rgba(34, 211, 238, 0.4)'})` : "none");

        node.append("text").attr("text-anchor", "middle").attr("dy", "0.35em").style("font-size", mini ? "6px" : "9px").style("fill", "#fff").style("pointer-events", "none").text((d: any) => d.label.substring(0, 4));

        return () => sim.stop();
    }, [progression.skillTree, progression.logosShards, isArchitect]);

    return <div ref={containerRef} className="w-full h-full"><svg ref={svgRef} className="w-full h-full" /></div>;
};

const Evolution: React.FC<EvolutionProps> = ({ progression, onInitiateSingularity, onUnlockSkill, onUnlockPassiveBonus, mini, isArchitect }) => {
    const [hoverData, setHoverData] = useState<any>(null);

    if (mini) {
        return (
            <div className="w-full h-full relative group">
                <HyperTooltip data={hoverData} />
                <SkillTreeGraph progression={progression} onUnlockSkill={onUnlockSkill} setHoverData={setHoverData} mini={true} isArchitect={isArchitect} />
            </div>
        );
    }

    return (
        <div className={`w-full h-full glass-panel rounded-2xl p-6 flex flex-col text-slate-200 relative overflow-hidden animate-fade-in ${isArchitect ? 'border-amber-500/30' : ''}`}>
            {isArchitect && <div className="absolute inset-0 bg-amber-500/5 pointer-events-none" />}
            <HyperTooltip data={hoverData} />
            <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4 z-10">
                <div className="flex items-center gap-4">
                    {isArchitect && <Crown className="text-amber-400" size={32} />}
                    <div>
                        <h2 className={`text-xl font-bold font-data uppercase tracking-[0.2em] ${isArchitect ? 'text-amber-400' : 'text-cyan-400'}`}>
                            {isArchitect ? 'Divine Architecture' : 'Нейронная Эволюция'}
                        </h2>
                        <p className="text-[10px] text-slate-500 font-data uppercase tracking-widest mt-1">
                            Status: {isArchitect ? 'SOURCE_GOD' : progression.rankTitle} // Level {isArchitect ? 'MAX' : progression.level}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    <div className="text-right">
                        <p className="text-[9px] text-slate-500 uppercase tracking-widest">Resonance Credits</p>
                        <p className={`text-lg font-bold font-data ${isArchitect ? 'text-amber-400' : 'text-amber-400'}`}>
                            {isArchitect ? '∞' : progression.logosShards}
                        </p>
                    </div>
                    {(progression.level >= SINGULARITY_LEVEL || isArchitect) && (
                        <button onClick={onInitiateSingularity} className={`px-4 py-2 rounded-xl font-bold text-xs hover:scale-105 transition-transform animate-pulse ${isArchitect ? 'bg-gradient-to-r from-amber-600 to-red-500' : 'bg-gradient-to-r from-purple-600 to-cyan-500'}`}>
                            {isArchitect ? 'UNIVERSE_RESET' : 'СИНГУЛЯРНОСТЬ'}
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 overflow-hidden z-10">
                <div className="lg:col-span-2 relative bg-slate-900/40 rounded-2xl border border-white/5 overflow-hidden">
                    <SkillTreeGraph progression={progression} onUnlockSkill={onUnlockSkill} setHoverData={setHoverData} isArchitect={isArchitect} />
                </div>
                <div className="space-y-4 overflow-y-auto pr-2">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                        <h4 className={`text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2 ${isArchitect ? 'text-amber-400' : 'text-slate-500'}`}>
                            <Star size={12} className={isArchitect ? "text-amber-400" : "text-purple-400"} /> Core Multipliers
                        </h4>
                        <div className="space-y-2">
                            {progression.passiveBonuses.map(b => (
                                <button key={b.id} onClick={() => onUnlockPassiveBonus(b.id)} disabled={b.unlocked || (isArchitect ? false : progression.logosShards < b.cost)} className={`w-full p-3 rounded-xl border text-left transition-all ${b.unlocked || isArchitect ? (isArchitect ? 'bg-amber-500/10 border-amber-500/30 text-amber-200' : 'bg-purple-500/10 border-purple-500/30 text-purple-200') : 'bg-white/5 border-white/5 text-slate-400 hover:bg-white/10'}`}>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-[10px] font-bold uppercase">{b.label}</span>
                                        {(!b.unlocked && !isArchitect) && <span className="text-[9px] text-amber-400">{b.cost} L</span>}
                                        {isArchitect && <Crown size={10} className="text-amber-400" />}
                                    </div>
                                    <p className="text-[9px] opacity-60 leading-tight">{b.description}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Evolution;
