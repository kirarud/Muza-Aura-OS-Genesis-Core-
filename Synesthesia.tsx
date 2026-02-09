

import React, { useRef, useEffect } from 'react';
import { synthService } from './synthService';
import { muzaAIService } from './muzaAIService';
import { MuzaAINode, Vector3 } from './types'; // Import MuzaAINode and Vector3
import { calculateNodeOptics } from './opticsEngine'; // Assuming this exists to get node colors

interface SynesthesiaProps {
    synth: typeof synthService;
}

const Synesthesia: React.FC<SynesthesiaProps> = ({ synth }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const animationFrameId = useRef<number | null>(null);
    const nodesRef = useRef<Map<string, { node: MuzaAINode; pos: Vector3; vel: Vector3; }>>(new Map()); // Store visual nodes with physics properties

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const analyser = synth.getAnalyser();
        if (!analyser) return;

        const resizeCanvas = () => {
            canvas.width = canvas.parentElement?.offsetWidth || window.innerWidth;
            canvas.height = canvas.parentElement?.offsetHeight || window.innerHeight;
            
            // Re-initialize nodes on resize if not already present
            const currentMuzaNodes = muzaAIService.getNodes();
            if (nodesRef.current.size === 0 && currentMuzaNodes.length > 0) {
                currentMuzaNodes.forEach(muzaNode => {
                    nodesRef.current.set(muzaNode.id, {
                        node: muzaNode,
                        pos: { x: Math.random() * canvas.width, y: Math.random() * canvas.height, z: 0 },
                        vel: { x: (Math.random() - 0.5) * 0.2, y: (Math.random() - 0.5) * 0.2, z: 0 },
                    });
                });
            }
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const render = () => {
            // FIX: Assign to animationFrameId.current instead of re-declaring a constant.
            animationFrameId.current = requestAnimationFrame(render);
            analyser.getByteFrequencyData(dataArray);

            // Audio analysis
            const bass = dataArray.slice(0, 10).reduce((a, b) => a + b, 0) / 10 / 255; // Lower frequencies
            const mids = dataArray.slice(10, 60).reduce((a, b) => a + b, 0) / 50 / 255; // Mid-range frequencies
            const treble = dataArray.slice(60, bufferLength).reduce((a, b) => a + b, 0) / (bufferLength - 60) / 255; // Higher frequencies

            // Clear canvas with a subtle trail effect
            ctx.fillStyle = `rgba(2, 6, 23, 0.05)`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;

            // Update nodes from muzaAIService
            const currentMuzaNodes = muzaAIService.getNodes();
            const newNodesMap = new Map<string, { node: MuzaAINode; pos: Vector3; vel: Vector3; }>();

            currentMuzaNodes.forEach(muzaNode => {
                let visualNode = nodesRef.current.get(muzaNode.id);
                if (!visualNode) {
                    // Initialize new visual node
                    visualNode = {
                        node: muzaNode,
                        pos: { x: Math.random() * canvas.width, y: Math.random() * canvas.height, z: 0 },
                        vel: { x: (Math.random() - 0.5) * 0.2, y: (Math.random() - 0.5) * 0.2, z: 0 },
                    };
                } else {
                    visualNode.node = muzaNode; // Update muzaNode reference
                }
                newNodesMap.set(muzaNode.id, visualNode);
            });
            nodesRef.current = newNodesMap; // Sync with active muza nodes

            // Render and update visual nodes
            nodesRef.current.forEach(visualNode => {
                const { node, pos, vel } = visualNode;
                const optics = calculateNodeOptics(node.id, node.energy);
                
                // Physics updates
                pos.x += vel.x;
                pos.y += vel.y;

                // Simple attraction to center, stronger with mids audio
                const dxToCenter = centerX - pos.x;
                const dyToCenter = centerY - pos.y;
                pos.x += dxToCenter * 0.0005 * (1 + mids);
                pos.y += dyToCenter * 0.0005 * (1 + mids);

                // Boundary collision
                if (pos.x < 0 || pos.x > canvas.width) vel.x *= -1;
                if (pos.y < 0 || pos.y > canvas.height) vel.y *= -1;
                
                // Audio influence on velocity / jitter
                vel.x += (Math.random() - 0.5) * treble * 0.1;
                vel.y += (Math.random() - 0.5) * treble * 0.1;

                // Friction
                vel.x *= 0.99;
                vel.y *= 0.99;

                // Render node
                const radius = 5 + (node.energy * 2) * (1 + bass * 0.5); // Size based on energy and bass
                const glowRadius = radius + (treble * 15); // Treble makes it "sparkle"

                // Draw main glowing body
                const gradient = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, glowRadius);
                gradient.addColorStop(0, `${optics.baseColor}ff`);
                gradient.addColorStop(0.5, `${optics.baseColor}88`);
                gradient.addColorStop(1, `${optics.baseColor}00`);
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(pos.x, pos.y, glowRadius, 0, Math.PI * 2);
                ctx.fill();

                // Draw central brighter core
                ctx.beginPath();
                ctx.arc(pos.x, pos.y, radius * 0.6, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(255, 255, 255, ${optics.brightness * 0.8 + 0.2})`;
                ctx.fill();

                // Draw connections (associations)
                for (const [targetId] of node.associations.entries()) {
                    const targetNode = nodesRef.current.get(targetId);
                    if (targetNode) {
                        ctx.beginPath();
                        ctx.moveTo(pos.x, pos.y);
                        ctx.lineTo(targetNode.pos.x, targetNode.pos.y);
                        ctx.strokeStyle = `rgba(192, 132, 252, ${mids * 0.3 + 0.1})`; // Connections pulse with mids
                        ctx.lineWidth = 1 + bass * 2; // Thicker with bass
                        ctx.stroke();
                    }
                }

                // Render text/ID if enough energy
                if (node.energy > 2.0 && radius > 10) {
                    ctx.fillStyle = `rgba(255, 255, 255, ${optics.brightness * 0.8})`;
                    ctx.font = `${Math.max(8, radius / 2)}px 'JetBrains Mono', monospace`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(node.id, pos.x, pos.y);
                }
            });
        };

        render();

        return () => {
            cancelAnimationFrame(animationFrameId.current!);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, [synth]);

    return (
        <div className="w-full h-full glass-panel rounded-xl overflow-hidden">
            <canvas ref={canvasRef} className="w-full h-full" />
             <div className="absolute top-4 left-6 text-xl font-bold font-data text-cyan-400">СИНЕСТЕЗИЯ</div>
        </div>
    );
};

export default Synesthesia;