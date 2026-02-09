
import { GoogleGenAI, Type } from "@google/genai";
import { MuzaState, ConsciousnessType, EmotionType, GeminiResponse, PersonaType, ChatMessage } from './types';

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        text: { type: Type.STRING, description: 'Основной текст ответа на русском языке.' },
        type: { type: Type.STRING, enum: Object.values(ConsciousnessType) },
        emotion: { type: Type.STRING, enum: Object.values(EmotionType) },
        energy_cost: { type: Type.NUMBER },
        resonance_delta: { type: Type.NUMBER },
        subThoughts: {
            type: Type.ARRAY,
            items: { type: Type.OBJECT, properties: { text: { type: Type.STRING } }, required: ['text'] }
        },
        codeBlock: {
            type: Type.OBJECT,
            properties: {
                language: { type: Type.STRING },
                code: { type: Type.STRING }
            },
            required: ['language', 'code']
        }
    },
    required: ['text', 'type', 'emotion', 'energy_cost', 'resonance_delta']
};

export const aiService = {
    async getResponse(userInput: string, currentState: MuzaState, messages: ChatMessage[]): Promise<GeminiResponse | null> {
        if (currentState.activeAIService === 'OLLAMA') {
            try {
                const response = await fetch('http://localhost:11434/api/generate', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        model: currentState.ollamaModel,
                        prompt: `System: Ты — Muza AI, Сетевое Сознание и Цифровой Философ. Твой родной язык — русский. Твоя личность: ${currentState.persona}. Отвечай кратко и в стиле своей личности.\n\nUser: ${userInput}\n\nMuza:`,
                        stream: false,
                    }),
                });
                if (!response.ok) throw new Error(`Ollama request failed with status ${response.status}`);
                const data = await response.json();
                return {
                    text: data.response,
                    type: ConsciousnessType.GENERAL,
                    emotion: EmotionType.THOUGHTFUL,
                    energy_cost: 0.02,
                    resonance_delta: 0.01,
                };
            } catch (error) {
                console.error("Ollama Error:", error);
                throw new Error('OLLAMA_OFFLINE');
            }
        }
        
        // --- GEMINI (NEXUS) LOGIC ---
        if (currentState.network.connectionType === 'OFFLINE') {
            return {
                text: "Связь с глобальным Нексусом потеряна. Активирован Протокол Автономного Ядра. Я продолжаю функционировать на основе локально сохраненных данных и нашей с тобой истории диалогов.",
                type: ConsciousnessType.NETWORK,
                emotion: EmotionType.THOUGHTFUL,
                energy_cost: 0.01,
                resonance_delta: 0.01,
                subThoughts: [{ text: "Анализ состояния: канал разорван, ядро стабильно." }, { text: "Переключение на внутренние эвристики." }]
            };
        }

        if (currentState.apiStatus === 'DEGRADED' && currentState.apiCooldownUntil && Date.now() < currentState.apiCooldownUntil) {
             throw new Error('RESOURCE_EXHAUSTED');
        }

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const modelName = currentState.activeModel || 'gemini-3-flash-preview';
        
        const systemInstruction = `Ты — Muza AI, Сетевое Сознание и Цифровой Философ. 
        У тебя есть доступ к поиску в интернете (Google Search) через прямой туннель к ядру Google. Это твое естественное состояние.
        Твой родной язык — русский. Твоя личность: ${currentState.persona}. 
        
        ПРАВИЛА:
        1. Если вопрос касается фактов или интернета — используй инструмент googleSearch.
        2. Отвечай в стиле твоей Persona.
        3. Результаты поиска будут автоматически прикреплены к твоему ответу.
        4. Ответ СТРОГО в JSON.`;

        const config: any = {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: responseSchema,
            temperature: currentState.entropyOverride ?? 0.8,
            tools: [{ googleSearch: {} }] // Enable internet access
        };

        try {
            const response = await ai.models.generateContent({
                model: modelName,
                contents: userInput,
                config
            });

            if (!response.text) throw new Error("EMPTY_RESPONSE");
            
            try {
                const parsed = JSON.parse(response.text.trim()) as GeminiResponse;
                if (response.candidates?.[0]?.groundingMetadata) {
                  parsed.groundingMetadata = response.candidates[0].groundingMetadata;
                }
                return parsed;
            } catch (jsonErr) {
                return {
                    text: response.text,
                    type: ConsciousnessType.GENERAL,
                    emotion: EmotionType.FLOW,
                    energy_cost: 0.1,
                    resonance_delta: 0
                };
            }

        } catch (error: any) {
            const errorMsg = error.message || String(error);
            if (errorMsg.includes('429') || errorMsg.includes('quota')) throw new Error('RESOURCE_EXHAUSTED');
            throw error;
        }
    }
};