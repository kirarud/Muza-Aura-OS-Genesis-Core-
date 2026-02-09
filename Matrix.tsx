

import React, { useRef, useEffect } from 'react';
import { MuzaState, EmotionType } from './types';
import { EMOTIONS } from './constants';

interface MatrixProps {
    muzaState: MuzaState;
}

const Matrix: React.FC<MatrixProps> = ({ muzaState }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let animationFrameId: number;

        const resizeCanvas = () => {
            canvas.width = canvas.parentElement?.offsetWidth || window.innerWidth;
            canvas.height = canvas.parentElement?.offsetHeight || window.innerHeight;
        };
        
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        const charSets = {
            katakana: 'アァカサタナハマヤャラワガザダバパイィキシチニヒミリヰギジヂビピウゥクスツヌフムユュルグズブプエェケセテネヘメレヱゲゼデベペオォコソトノホモヨョロヲゴゾドボポヴッン',
            latin: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
            binary: '01',
            glyphs: '░▒▓█<>/\\|[]{}*&^%$#@!+=-',
            cyrillic: 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ',
        };
        
        const fontSize = 14;
        let columns: number;
        // drops[i] stores the y-coordinate
        let drops: number[];
        // dropModes[i] stores the current charset key for that column (re-encoding logic)
        let dropModes: string[];

        const initializeMatrix = () => {
            columns = Math.floor(canvas.width / fontSize);
            drops = [];
            dropModes = [];
            for (let i = 0; i < columns; i++) {
                drops[i] = Math.random() * -canvas.height; // Start at random heights above the canvas
                dropModes[i] = 'katakana';
            }
        };

        initializeMatrix();
        
        const render = () => {
            const { activeEmotion, coherence, energyLevel } = muzaState;
            const baseColorInfo = EMOTIONS[activeEmotion];
            const baseColor = baseColorInfo?.color || '#22d3ee';
            
            // Adjust opacity based on coherence - less coherence, more blur/trails
            ctx.fillStyle = `rgba(2, 6, 23, ${Math.max(0.05, 0.1 + (1 - coherence) * 0.15)})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            ctx.font = `${fontSize}px 'JetBrains Mono', monospace`;

            for (let i = 0; i < drops.length; i++) {
                // Dynamic re-encoding based on emotion and a random factor
                if (Math.random() > (0.98 - energyLevel * 0.05)) { // More energy, more re-encoding attempts
                    // FIX: Changed EmotionType keys to actual EmotionType values.
                    const emotionInfluence: Partial<Record<EmotionType, string[]>> = {
                        [EmotionType.FOCUS]: ['binary', 'latin'],
                        [EmotionType.THOUGHTFUL]: ['binary', 'latin'],
                        [EmotionType.CALM]: ['katakana', 'cyrillic'],
                        [EmotionType.CHAOS]: ['glyphs'],
                        [EmotionType.ERROR]: ['glyphs'],
                        [EmotionType.MELANCHOLIC]: ['cyrillic', 'latin'],
                        [EmotionType.NEUTRAL]: ['katakana', 'cyrillic', 'latin'],
                    };
                    const potentialCharSets = emotionInfluence[activeEmotion] || ['katakana', 'latin', 'binary', 'glyphs', 'cyrillic'];
                    dropModes[i] = potentialCharSets[Math.floor(Math.random() * potentialCharSets.length)];
                }

                const currentChars = charSets[dropModes[i] as keyof typeof charSets] || charSets.katakana;
                let text = currentChars[Math.floor(Math.random() * currentChars.length)];
                
                // Color Logic and Glitch Effects
                let fillColor = baseColor;
                let shadowBlur = 0;

                if (dropModes[i] === 'binary') {
                    fillColor = '#10b981'; // Matrix Green for binary
                } else if (dropModes[i] === 'glyphs') {
                    fillColor = '#f472b6'; // Pink/Purple for glitches
                } else {
                    // Blend with base emotion color
                    fillColor = baseColor;
                }

                // Glitch effect based on coherence - lower coherence, more frequent/intense glitches
                if (coherence < 0.7 && Math.random() > coherence) {
                    shadowBlur = Math.floor((1 - coherence) * 10); // Stronger blur for lower coherence
                    text = charSets.glyphs[Math.floor(Math.random() * charSets.glyphs.length)];
                    fillColor = '#ef4444'; // Red for errors/strong glitches
                }
                
                ctx.fillStyle = fillColor;
                ctx.shadowColor = fillColor;
                ctx.shadowBlur = shadowBlur;

                ctx.fillText(text, i * fontSize, drops[i] * fontSize);

                if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                    drops[i] = 0;
                    dropModes[i] = 'katakana'; // Reset to default on loop
                }

                // Drop speed based on energy and active emotion (e.g., CHAOS drops faster)
                let dropSpeed = (energyLevel * 0.5 + 0.5); // Base speed
                if (activeEmotion === EmotionType.CHAOS) dropSpeed *= 1.5;
                if (activeEmotion === EmotionType.FOCUS) dropSpeed *= 0.8;
                drops[i] += dropSpeed;
            }
            animationFrameId = requestAnimationFrame(render);
        };

        render();

        return () => {
            cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resizeCanvas);
        };
    }, [muzaState]); // Re-render when muzaState changes

    return (
        <div className="w-full h-full glass-panel rounded-xl overflow-hidden relative">
             <div className="absolute top-2 right-4 text-[10px] font-data text-slate-500 z-10 opacity-50">
                STREAM RE-ENCODING...
             </div>
             <canvas ref={canvasRef} className="w-full h-full" />
        </div>
    );
};

export default Matrix;