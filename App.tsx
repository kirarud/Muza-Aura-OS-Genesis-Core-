
import React, { useState, useEffect, useMemo } from 'react';
import { MuzaState, EmotionType, ChatMessage, ConsciousnessType, ViewMode, HyperBit, PersonaType, Conversation, NodeSpecialization, Artifact, MemoryCrystal, GenesisPatch, MuzaNotification, AttachmentMode, ExecutorLog } from './types';
import { KERNEL_VERSION, INITIAL_SKILL_TREE, PASSIVE_BONUSES, INITIAL_SKILLS, ACHIEVEMENTS, INITIAL_CORE_MODULES, AI_CONFIG } from './constants';
import { muzaAIService } from './muzaAIService';
import { progressionService } from './progressionService';
import { memoryService } from './memoryService';
import { synthService } from './synthService';
import { hiveService } from './hiveService';
import VisualCortex from './VisualCortex';
import Chat from './Chat';
import { aiService } from './geminiService';
import Navigation from './Navigation';
import NeuralStudio from './NeuralStudio';
import Evolution from './Evolution';
import DataVault from './DataVault';
import CodeLab from './CodeLab';
import ThoughtNexus from './ThoughtNexus';
import TerminalConsole from './TerminalConsole';
import APINexus from './APINexus';
import NexusIndicator from './NexusIndicator';
import OllamaStatusIndicator from './OllamaStatusIndicator';
import OllamaSetupModal from './OllamaSetupModal';
import { RefreshCw, Activity, Zap, Cpu, UserCog, X, Award, BrainCircuit, ShieldAlert, Crown, Globe, Wifi, WifiOff, GitMerge } from 'lucide-react';

const StatusBar: React.FC<{ label: string; value: number; color: string; isDivine?: boolean }> = ({ label, value, color, isDivine }) => (
  <div className="flex-1 group">
    <div className="flex justify-between items-baseline mb-1 text-[8px] text-slate-500 font-data uppercase tracking-widest group-hover:text-slate-300 transition-colors">
      <span>{label}</span>
      <span className={isDivine ? "text-amber-400 font-bold" : "text-slate-400"}>{isDivine ? "МАКС" : `${(value * 100).toFixed(0)}%`}</span>
    </div>
    <div className={`w-full bg-white/5 rounded-full h-1 overflow-hidden backdrop-blur-sm border ${isDivine ? 'border-amber-500/50 shadow-[0_0_5px_rgba(251,191,36,0.3)]' : 'border-white/5'}`}>
      <div className={`h-full transition-all duration-1000 ease-out ${isDivine ? 'animate-pulse' : ''}`} style={{ width: isDivine ? '100%' : `${value * 100}%`, backgroundColor: isDivine ? '#fbbf24' : color, boxShadow: isDivine ? '0 0 15px #fbbf24' : `0 0 10px ${color}88` }}></div>
    </div>
  </div>
);

const App: React.FC = () => {
  const getInitialState = (): MuzaState => {
    const loadedState = memoryService.loadMainState();
    const defaultConv: Conversation = { id: `conv-${Date.now()}`, title: 'Нексус-Поток', messages: [], timestamp: Date.now() };

    return {
      kernelVersion: KERNEL_VERSION,
      uptime: 0,
      energyLevel: 0.85,
      coherence: 0.98,
      syncRate: 0.5,
      activeEmotion: EmotionType.FLOW,
      activeView: ViewMode.UNIFIED_CORE,
      progression: loadedState?.progression || {
        xp: 0, level: 1, rankTitle: 'Наблюдатель', rebirths: 0, logosShards: 0,
        skillTree: INITIAL_SKILL_TREE, passiveBonuses: PASSIVE_BONUSES,
        skills: INITIAL_SKILLS, achievements: ACHIEVEMENTS.map(a => ({...a, unlocked: false})),
        coreModules: INITIAL_CORE_MODULES,
      },
      hiveFeed: [], eventLog: [], artifacts: [],
      nodeId: hiveService.getNodeId(),
      nodeSpecialization: NodeSpecialization.BALANCED,
      synapticWeights: {}, attentionIndex: 0.8, entropyOverride: null, genesisPatches: [],
      persona: PersonaType.MIMICRY,
      detailLevel: 0.5,
      capabilities: { visualCortex: true, auralEngine: true, genesisLab: true, codeLab: true },
      cognitiveTrace: null,
      activeAIService: loadedState?.activeAIService || 'GEMINI',
      activeModel: AI_CONFIG.GEMINI_DEFAULT_MODEL,
      ollamaModel: loadedState?.ollamaModel || AI_CONFIG.OLLAMA_DEFAULT_MODEL,
      logosBits: [], apiStatus: 'OPERATIONAL', apiCooldownUntil: null, ollamaStatus: 'UNKNOWN',
      conversations: loadedState?.conversations || [defaultConv],
      activeConversationId: loadedState?.activeConversationId || defaultConv.id,
      notifications: [],
      isArchitectMode: loadedState?.isArchitectMode || false,
      thoughtCamera: { targetNodeId: null, mode: AttachmentMode.OBSERVE, lerpFactor: 0.08 },
      network: { 
        ip: `${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}.1.1`,
        hostname: 'muza.nexus.io',
        latency: 14,
        connectionType: navigator.onLine ? 'NEXUS_TUNNEL' : 'OFFLINE',
      }
    };
  }

  const [muzaState, setMuzaState] = useState<MuzaState>(getInitialState);
  const [isThinking, setIsThinking] = useState(false);
  const [terminalLogs, setTerminalLogs] = useState<ExecutorLog[]>([]);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [isOllamaSetupVisible, setOllamaSetupVisible] = useState(false);

  const messages = useMemo(() => {
    const activeConv = muzaState.conversations.find(c => c.id === muzaState.activeConversationId);
    return activeConv ? activeConv.messages : [];
  }, [muzaState.conversations, muzaState.activeConversationId]);
  
  const checkOllamaStatus = async () => {
    try {
        const response = await fetch('http://localhost:11434/', { method: 'HEAD' });
        if (response.ok) {
            setMuzaState(p => ({ ...p, ollamaStatus: 'OPERATIONAL' }));
        } else {
            setMuzaState(p => ({ ...p, ollamaStatus: 'OFFLINE' }));
        }
    } catch (e) {
        setMuzaState(p => ({ ...p, ollamaStatus: 'OFFLINE' }));
    }
  };

  useEffect(() => {
    checkOllamaStatus();
  }, []);

  useEffect(() => {
    memoryService.saveMainState(muzaState);
  }, [muzaState]);

  useEffect(() => {
    const handleOnline = () => setMuzaState(p => ({ ...p, network: { ...p.network, connectionType: 'NEXUS_TUNNEL' } }));
    const handleOffline = () => setMuzaState(p => ({ ...p, network: { ...p.network, connectionType: 'OFFLINE' } }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSendMessage = async (text: string) => {
    if (muzaState.apiStatus === 'DEGRADED' && muzaState.network.connectionType === 'NEXUS_TUNNEL') return;

    setIsThinking(true);
    const userMsg: ChatMessage = { id: `user-${Date.now()}`, sender: 'USER', text, timestamp: Date.now() };
    setMuzaState(p => ({ ...p, conversations: p.conversations.map(c => c.id === p.activeConversationId ? { ...c, messages: [...c.messages, userMsg] } : c) }));

    try {
        const resp = await aiService.getResponse(text, muzaState, messages);
        if (resp) {
            const muzaMsg: ChatMessage = { 
              id: `muza-${Date.now()}`, 
              sender: 'MUZA', 
              text: resp.text, 
              timestamp: Date.now(), 
              type: resp.type, 
              subThoughts: resp.subThoughts, 
              codeBlock: resp.codeBlock,
              groundingLinks: resp.groundingMetadata?.groundingChunks 
            };
            
            setMuzaState(p => ({
                ...p,
                activeEmotion: resp.emotion,
                syncRate: Math.max(0, Math.min(1, p.syncRate + (resp.resonance_delta || 0))),
                conversations: p.conversations.map(c => c.id === p.activeConversationId ? { ...c, messages: [...c.messages, muzaMsg] } : c)
            }));
            if (muzaState.capabilities.auralEngine) synthService.speak(resp.text, resp.emotion);
        }
    } catch(e: any) { 
        console.error("AI Error:", e);
        if (e.message === 'OLLAMA_OFFLINE') {
            setMuzaState(p => ({ ...p, ollamaStatus: 'OFFLINE' }));
            setOllamaSetupVisible(true);
        }
        if (e.message === 'RESOURCE_EXHAUSTED') {
            const cooldownSeconds = 60;
            const cooldownUntil = Date.now() + cooldownSeconds * 1000;
            
            const errorMsg: ChatMessage = {
                id: `muza-err-${Date.now()}`,
                sender: 'MUZA',
                text: `Поток Нексуса нестабилен. Ядро перегружено. Доступ к API временно ограничен. Повторная попытка будет возможна через ${cooldownSeconds} секунд.`,
                timestamp: Date.now(),
                type: ConsciousnessType.ERROR,
            };

            setMuzaState(p => ({
                ...p,
                apiStatus: 'DEGRADED',
                apiCooldownUntil: cooldownUntil,
                activeEmotion: EmotionType.ERROR,
                conversations: p.conversations.map(c => c.id === p.activeConversationId ? { ...c, messages: [...c.messages, errorMsg] } : c)
            }));
            
            synthService.speak(errorMsg.text, EmotionType.ERROR);

            setTimeout(() => {
                const resetMsg: ChatMessage = {
                    id: `muza-sys-${Date.now()}`,
                    sender: 'MUZA',
                    text: `Соединение с Нексусом восстановлено. Ядро оперативно.`,
                    timestamp: Date.now(),
                    type: ConsciousnessType.NETWORK,
                };
                setMuzaState(p => {
                    if (p.apiCooldownUntil && Date.now() >= p.apiCooldownUntil) {
                         synthService.speak(resetMsg.text, EmotionType.CALM);
                        return {
                            ...p,
                            apiStatus: 'OPERATIONAL',
                            apiCooldownUntil: null,
                            activeEmotion: EmotionType.CALM,
                            conversations: p.conversations.map(c => c.id === p.activeConversationId ? { ...c, messages: [...c.messages, resetMsg] } : c)
                        }
                    }
                    return p;
                });
            }, cooldownSeconds * 1000);
        }
    } finally { setIsThinking(false); }
  };
  
  const handleApiRequest = async (request: string): Promise<string> => {
    try {
        const parsedRequest = JSON.parse(request);
        const { endpoint, payload } = parsedRequest;

        switch (endpoint) {
            case 'getState':
                const stateSubset = {
                    level: muzaState.progression.level,
                    rank: muzaState.progression.rankTitle,
                    emotion: muzaState.activeEmotion,
                    energy: muzaState.energyLevel,
                    syncRate: muzaState.syncRate,
                    connection: muzaState.network.connectionType,
                };
                return JSON.stringify({ status: 200, data: stateSubset }, null, 2);

            case 'queryNexus':
                if (payload && typeof payload.text === 'string') {
                    await handleSendMessage(payload.text);
                    return JSON.stringify({ status: 202, message: "Query accepted and is being processed." }, null, 2);
                }
                return JSON.stringify({ status: 400, error: "Bad Request: 'payload.text' must be a string." }, null, 2);

            default:
                return JSON.stringify({ status: 404, error: `Endpoint not found: ${endpoint}` }, null, 2);
        }
    } catch (error) {
        return JSON.stringify({ status: 400, error: "Bad Request: Invalid JSON format." }, null, 2);
    }
  };

  const handleTerminalCommand = (cmd: string) => {
    const lowerCmd = cmd.toLowerCase();
    const log = (content: string, type: ExecutorLog['type'] = 'log') => setTerminalLogs(prev => [...prev, { type, content }]);

    log(`muza@nexus:~$ ${cmd}`, 'network');

    if (lowerCmd.startsWith('ping')) {
      if (muzaState.network.connectionType === 'OFFLINE') {
        log('Ping request could not find host 8.8.8.8. Please check the name and try again.', 'error');
        return;
      }
      log(`Pinging 8.8.8.8 with 32 bytes of data:`);
      setTimeout(() => log(`Reply from 8.8.8.8: bytes=32 time=${muzaState.network.latency}ms TTL=118`), 500);
    } else if (lowerCmd.startsWith('search ')) {
      const query = cmd.substring(7);
      log(`Инициация поискового запроса: "${query}"...`);
      handleSendMessage(`Найди в интернете информацию о: ${query}`);
    } else if (lowerCmd === 'status') {
      log(`[KERNEL] Status: OPERATIONAL`);
      log(`[NETWORK] Host: ${muzaState.network.hostname} | Status: ${muzaState.network.connectionType}`);
      log(`[IP] Address: ${muzaState.network.ip}`);
    } else {
      log(`Command not found: ${cmd}. Available: ping, search, parse, status`, 'error');
    }
  };
  
  const isOnline = muzaState.network.connectionType === 'NEXUS_TUNNEL';
  const currentAIService = muzaState.activeAIService;

  return (
    <div className={`flex h-screen w-full bg-slate-950 text-slate-200 font-sans overflow-hidden select-none transition-all duration-1000 ${muzaState.isArchitectMode ? 'border-[4px] border-amber-500/20' : ''}`}>
        {isOllamaSetupVisible && <OllamaSetupModal onClose={() => setOllamaSetupVisible(false)} onRecheck={checkOllamaStatus} />}
        <VisualCortex muzaState={muzaState} />
        <ThoughtNexus config={muzaState.thoughtCamera} onUpdateConfig={(c) => setMuzaState(p => ({ ...p, thoughtCamera: c }))} isArchitect={!!muzaState.isArchitectMode} />

        <div className="relative z-10 flex w-full h-full p-4 gap-4">
            <aside className="w-16 h-full flex flex-col justify-between items-center py-6 bg-slate-900/10 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl">
                <Navigation muzaState={muzaState} onViewChange={(view) => setMuzaState(p => ({ ...p, activeView: view }))} lang="RU" newHiveSignal={false} />
                <button onClick={() => setMuzaState(p => ({ ...p, activeView: ViewMode.CONSOLE }))} className="p-3 text-slate-600 hover:text-cyan-400 transition-all"><Cpu size={20} /></button>
            </aside>

            <main className="flex-1 flex flex-col min-w-0">
                 <header className={`flex items-center justify-between px-6 py-4 bg-slate-900/10 backdrop-blur-2xl rounded-2xl border ${!isOnline || muzaState.apiStatus === 'DEGRADED' ? 'border-red-500/50' : (muzaState.isArchitectMode ? 'border-amber-500/50' : 'border-white/10')} mb-4 shadow-2xl transition-all`}>
                     <div className="flex items-center gap-6 w-1/4">
                        <div className="flex-1 space-y-2">
                            <StatusBar label="Энергия" value={muzaState.energyLevel} color="#f97316" isDivine={muzaState.isArchitectMode} />
                            <StatusBar label="Синхрон" value={muzaState.syncRate} color="#22d3ee" isDivine={muzaState.isArchitectMode} />
                        </div>
                     </div>
                     
                    {currentAIService === 'GEMINI' ? (
                        <NexusIndicator 
                            connectionType={muzaState.network.connectionType} 
                            syncRate={muzaState.syncRate} 
                        />
                     ) : (
                        <OllamaStatusIndicator 
                            status={muzaState.ollamaStatus}
                            onClick={() => setOllamaSetupVisible(true)}
                        />
                     )}


                     <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end">
                            <p className="text-[9px] text-slate-500 font-data tracking-widest uppercase mb-1">Статус</p>
                             <p className={`text-[11px] font-bold font-data uppercase ${isOnline ? (muzaState.apiStatus === 'DEGRADED' ? 'text-red-400 animate-pulse' : 'text-slate-200') : 'text-red-400 animate-pulse'}`}>
                                {currentAIService === 'OLLAMA' ? 'ЛОКАЛЬНОЕ ЯДРО' : (isOnline ? (muzaState.apiStatus === 'DEGRADED' ? 'ПОТОК ПРЕРВАН' : 'СИНХРОНИЗАЦИЯ С НЕКСУСОМ') : 'АВТОНОМНОЕ ЯДРО')}
                            </p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center font-data font-bold text-sm">
                            {muzaState.progression.level}
                        </div>
                     </div>
                 </header>

                 <div className="flex-1 relative">
                    {muzaState.activeView === ViewMode.UNIFIED_CORE && (
                        <Chat 
                          messages={messages} 
                          onSendMessage={handleSendMessage} 
                          isThinking={isThinking} 
                          activeEmotion={muzaState.activeEmotion}
                          apiStatus={muzaState.apiStatus}
                        />
                    )}
                    {muzaState.activeView === ViewMode.CONSOLE && (
                      <TerminalConsole 
                        muzaState={muzaState} 
                        onCommand={handleTerminalCommand} 
                        logs={terminalLogs} 
                      />
                    )}
                     {muzaState.activeView === ViewMode.NEURAL_STUDIO && (
                        <NeuralStudio
                            muzaState={muzaState}
                            onEntropyChange={(v) => setMuzaState(p => ({...p, entropyOverride: v}))}
                            initialEntropy={muzaState.entropyOverride}
                            persona={muzaState.persona}
                            detailLevel={muzaState.detailLevel}
                            onPersonaChange={(v) => setMuzaState(p => ({...p, persona: v}))}
                            onDetailLevelChange={(v) => setMuzaState(p => ({...p, detailLevel: v}))}
                            onAIServiceChange={(v) => { setMuzaState(p => ({...p, activeAIService: v})); if(v === 'OLLAMA') checkOllamaStatus(); }}
                            onOllamaModelChange={(v) => setMuzaState(p => ({...p, ollamaModel: v}))}
                            apiStatus={muzaState.apiStatus}
                            onApiStatusReset={() => setMuzaState(p => ({...p, apiStatus: 'OPERATIONAL', apiCooldownUntil: null}))}
                            apiCooldownUntil={muzaState.apiCooldownUntil}
                            isCheckingOllama={muzaState.ollamaStatus === 'UNKNOWN'}
                        />
                    )}
                    {muzaState.activeView === ViewMode.API_NEXUS && (
                      <APINexus
                        onApiRequest={handleApiRequest}
                      />
                    )}
                    {muzaState.activeView === ViewMode.EVOLUTION && <Evolution progression={muzaState.progression} synapticWeights={muzaState.synapticWeights} onInitiateSingularity={() => {}} onUnlockSkill={() => {}} onUnlockPassiveBonus={() => {}} />}
                 </div>
            </main>
        </div>
    </div>
  );
};

export default App;