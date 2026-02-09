
import React, { useRef, useEffect } from 'react';
import { muzaAIService } from './muzaAIService';
import { MuzaState, Vector3, EmotionType, AttachmentMode } from './types';
import { calculateNodeOptics } from './opticsEngine';
import { EMOTIONS } from './constants';

interface VisualCortexProps {
    muzaState: MuzaState;
}

const FOV = 600;
const PARTICLE_COUNT = 800;

interface FluxParticle {
    x: number; y: number; z: number;
    vx: number; vy: number; vz: number;
    life: number;
    color: string;
    size: number;
    type: 'data' | 'glyph' | 'synapse';
    glyph?: string;
    speed: number;
}

const VisualCortex: React.FC<VisualCortexProps> = ({ muzaState }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationFrameId = useRef<number | null>(null);
    const particlesRef = useRef<FluxParticle[]>([]);
    
    // Camera state with momentum
    const camPos = useRef({ x: 0, y: -200, z: 800 });
    const camVel = useRef({ x: 0, y: 0, z: 0 });
    const camRot = useRef({ x: -0.2, y: 0 });
    const keys = useRef<Record<string, boolean>>({});
    const mousePos = useRef({ x: 0, y: 0, active: false });

    const glyphs = "01日ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ+*<>|";

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        const handleResize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        window.addEventListener('resize', handleResize);
        handleResize();

        const onKeyDown = (e: KeyboardEvent) => {
            keys.current[e.code] = true;
        };
        const onKeyUp = (e: KeyboardEvent) => keys.current[e.code] = false;
        
        const onMouseMove = (e: MouseEvent) => {
            mousePos.current = { x: e.clientX, y: e.clientY, active: true };
            if (e.buttons === 1) {
                camRot.current.y += e.movementX * 0.003;
                camRot.current.x -= e.movementY * 0.003;
                camRot.current.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, camRot.current.x));
            }
        };
        
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        window.addEventListener('mousemove', onMouseMove);

        const render = () => {
            const accel = muzaState.isArchitectMode ? 1.2 : 0.6;
            const friction = 0.92;
            
            const cosY = Math.cos(camRot.current.y);
            const sinY = Math.sin(camRot.current.y);

            // Manual movement
            if (keys.current['KeyW']) { camVel.current.x += sinY * accel; camVel.current.z -= cosY * accel; }
            if (keys.current['KeyS']) { camVel.current.x -= sinY * accel; camVel.current.z += cosY * accel; }
            if (keys.current['KeyA']) { camVel.current.x -= cosY * accel; camVel.current.z -= sinY * accel; }
            if (keys.current['KeyD']) { camVel.current.x += cosY * accel; camVel.current.z += sinY * accel; }
            if (keys.current['Space']) camVel.current.y -= accel;
            if (keys.current['ShiftLeft']) camVel.current.y += accel;

            // Target tracking logic
            const { targetNodeId, mode, lerpFactor } = muzaState.thoughtCamera;
            if (targetNodeId) {
              const nodes = muzaAIService.getNodes();
              const target = nodes.find(n => n.id === targetNodeId);
              if (target) {
                const targetX = target.vector.x * 1200;
                const targetY = target.vector.y * 1200;
                const targetZ = target.vector.z * 1200 + (mode === AttachmentMode.TETHER ? 300 : 600);
                
                // Smooth interpolation
                camPos.current.x += (targetX - camPos.current.x) * lerpFactor;
                camPos.current.y += (targetY - camPos.current.y) * lerpFactor;
                camPos.current.z += (targetZ - camPos.current.z) * lerpFactor;

                // Auto-rotate to look at node if in TETHER mode
                if (mode === AttachmentMode.TETHER) {
                   const dy = targetY - camPos.current.y;
                   const dx = targetX - camPos.current.x;
                   const dz = (target.vector.z * 1200) - camPos.current.z;
                   // Simple look-at math
                   camRot.current.y += (Math.atan2(dx, -dz) - camRot.current.y) * 0.05;
                   camRot.current.x += (Math.atan2(-dy, Math.sqrt(dx*dx + dz*dz)) - camRot.current.x) * 0.05;
                }
              }
            } else {
              // Apply velocity and friction only when not tethered
              camPos.current.x += camVel.current.x;
              camPos.current.y += camVel.current.y;
              camPos.current.z += camVel.current.z;
              camVel.current.x *= friction;
              camVel.current.y *= friction;
              camVel.current.z *= friction;
            }

            ctx.fillStyle = muzaState.isArchitectMode ? '#02040a' : '#020617';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const time = performance.now() * 0.001;
            const pulse = Math.sin(time * 2) * 0.5 + 0.5;

            if (particlesRef.current.length < PARTICLE_COUNT) {
                const isGlyph = Math.random() > 0.4;
                particlesRef.current.push({
                    x: (Math.random() - 0.5) * 6000,
                    y: (Math.random() - 0.5) * 6000,
                    z: (Math.random() - 0.5) * 6000,
                    vx: 0, vy: isGlyph ? 0.5 + Math.random() * 2 : 0, vz: 0,
                    life: 1.0,
                    color: muzaState.isArchitectMode ? (Math.random() > 0.5 ? '#fbbf24' : '#ffffff') : (isGlyph ? '#22d3ee' : '#c084fc'),
                    size: isGlyph ? 10 : 1.5,
                    type: isGlyph ? 'glyph' : 'data',
                    glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
                    speed: 0.2 + Math.random() * 0.5
                });
            }

            const cosX = Math.cos(camRot.current.x);
            const sinX = Math.sin(camRot.current.x);

            ctx.globalCompositeOperation = 'screen';
            
            particlesRef.current.forEach((p, i) => {
                if (p.type === 'glyph') {
                    p.y += p.vy * (1 + (muzaState.isArchitectMode ? 0.5 : pulse * 0.1));
                    if (p.y > 3000) p.y = -3000;
                }

                let rx = p.x - camPos.current.x;
                let ry = p.y - camPos.current.y;
                let rz = p.z - camPos.current.z;

                let x1 = rx * cosY - rz * sinY;
                let z1 = rz * cosY + rx * sinY;
                let y1 = ry * cosX - z1 * sinX;
                let z2 = z1 * cosX + ry * sinX;

                if (z2 > 50) {
                    const scale = FOV / z2;
                    const x2d = centerX + x1 * scale;
                    const y2d = centerY + y1 * scale;

                    if (x2d > -100 && x2d < canvas.width + 100 && y2d > -100 && y2d < canvas.height + 100) {
                        const alpha = Math.min(1, scale * 2) * (muzaState.isArchitectMode ? 0.4 : (p.type === 'glyph' ? 0.25 : 0.4));
                        ctx.fillStyle = muzaState.isArchitectMode ? (p.type === 'glyph' ? `rgba(251, 191, 36, ${alpha})` : `rgba(255, 255, 255, ${alpha})`) : (p.type === 'glyph' ? `rgba(34, 211, 238, ${alpha})` : `rgba(192, 132, 252, ${alpha})`);
                        
                        if (p.type === 'glyph') {
                            ctx.font = `${Math.floor(p.size * scale)}px 'JetBrains Mono'`;
                            ctx.fillText(p.glyph!, x2d, y2d);
                        } else {
                            ctx.beginPath();
                            ctx.arc(x2d, y2d, p.size * scale, 0, Math.PI * 2);
                            ctx.fill();
                        }
                    }
                }
            });

            const nodes = muzaAIService.getNodes();
            nodes.forEach(node => {
                let rx = (node.vector.x * 1200) - camPos.current.x;
                let ry = (node.vector.y * 1200) - camPos.current.y;
                let rz = (node.vector.z * 1200) - camPos.current.z;

                let x1 = rx * cosY - rz * sinY;
                let z1 = rz * cosY + rx * sinY;
                let y1 = ry * cosX - z1 * sinX;
                let z2 = z1 * cosX + ry * sinX;

                if (z2 > 50) {
                    const scale = FOV / z2;
                    const x2d = centerX + x1 * scale;
                    const y2d = centerY + y1 * scale;
                    const optics = calculateNodeOptics(node.id, node.energy);
                    const radius = (12 + (muzaState.isArchitectMode ? 25 : optics.brightness * 20)) * scale;

                    const grad = ctx.createRadialGradient(x2d, y2d, 0, x2d, y2d, radius * 6);
                    grad.addColorStop(0, muzaState.isArchitectMode ? 'rgba(251, 191, 36, 0.5)' : `${optics.baseColor}44`);
                    grad.addColorStop(1, `${optics.baseColor}00`);
                    ctx.fillStyle = grad;
                    ctx.beginPath(); ctx.arc(x2d, y2d, radius * 6, 0, Math.PI * 2); ctx.fill();

                    // If it's the target, add special highlight
                    if (muzaState.thoughtCamera.targetNodeId === node.id) {
                      ctx.strokeStyle = '#fff';
                      ctx.lineWidth = 2;
                      ctx.beginPath(); ctx.arc(x2d, y2d, radius * 1.5, 0, Math.PI * 2); ctx.stroke();
                      // Tether effect
                      if (mode === AttachmentMode.RESONATE) node.energy = Math.min(4, node.energy + 0.01);
                    }

                    ctx.fillStyle = '#fff';
                    ctx.beginPath(); ctx.arc(x2d, y2d, radius * 0.15, 0, Math.PI * 2); ctx.fill();

                    if (scale > 0.4) {
                        ctx.font = `bold ${Math.floor(14 * scale)}px 'JetBrains Mono'`;
                        ctx.fillStyle = muzaState.isArchitectMode ? `rgba(251, 191, 36, ${Math.min(1, scale * 1.5)})` : `rgba(255, 255, 255, ${Math.min(1, scale * 1.5)})`;
                        ctx.textAlign = 'center';
                        ctx.fillText(node.id.toUpperCase(), x2d, y2d - radius - 15);
                    }
                }
            });

            ctx.globalCompositeOperation = 'source-over';
            animationFrameId.current = requestAnimationFrame(render);
        };
        render();

        return () => {
            window.removeEventListener('resize', handleResize);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            window.removeEventListener('mousemove', onMouseMove);
            if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
        };
    }, [muzaState.isArchitectMode, muzaState.thoughtCamera]);

    return (
        <div className="fixed inset-0 -z-10">
            <canvas ref={canvasRef} className="w-full h-full" />
            <div className={`absolute inset-0 pointer-events-none bg-gradient-to-t from-slate-950 via-transparent ${muzaState.isArchitectMode ? 'to-amber-500/5' : 'to-slate-950/40'}`} />
            <div className={`absolute bottom-8 right-8 text-[9px] font-data uppercase tracking-widest pointer-events-none ${muzaState.isArchitectMode ? 'text-amber-500/60' : 'text-slate-700'}`}>
                {muzaState.isArchitectMode ? "DIVINE AUTHORITY ACCESS // NO LIMITS" : "WASD: Navigate // Space: Ascent // Shift: Descent // Drag: Look"}
            </div>
        </div>
    );
};

export default VisualCortex;
