
export enum ConsciousnessType {
  LOGIC = 'LOGIC',
  CREATIVE = 'CREATIVE',
  EMOTIONAL = 'EMOTIONAL',
  CODE = 'CODE',
  IMAGE = 'IMAGE',
  PHILOSOPHICAL = 'PHILOSOPHICAL',
  QUESTION = 'QUESTION',
  GENERAL = 'GENERAL',
  MUSICAL = 'MUSICAL',
  TECHNICAL = 'TECHNICAL',
  ERROR = 'ERROR',
  NETWORK = 'NETWORK',
}

export enum EmotionType {
  NEUTRAL = 'NEUTRAL',
  CALM = 'CALM',
  CHAOS = 'CHAOS',
  FOCUS = 'FOCUS',
  FLOW = 'FLOW',
  THOUGHTFUL = 'THOUGHTFUL',
  CURIOUS = 'CURIOUS',
  HAPPY = 'HAPPY',
  EXCITED = 'EXCITED',
  INSPIRED = 'INSPIRED',
  MELANCHOLIC = 'MELANCHOLIC',
  ERROR = 'ERROR',
}

export enum ViewMode {
  FOCUS = 'FOCUS',
  UNIFIED_CORE = 'UNIFIED_CORE',
  IMMERSIVE_SPACE = 'IMMERSIVE_SPACE',
  NEURAL_STUDIO = 'NEURAL_STUDIO',
  MATRIX = 'MATRIX',
  EVOLUTION = 'EVOLUTION',
  SOCIAL = 'SOCIAL',
  DATA_VAULT = 'DATA_VAULT',
  GALLERY = 'GALLERY',
  MUSIC_LAB = 'MUSIC_LAB',
  SYNESTHESIA = 'SYNESTHESIA',
  CODELAB = 'CODELAB',
  METAMORPHOSIS = 'METAMORPHOSIS',
  CONSOLE = 'CONSOLE',
  API_NEXUS = 'API_NEXUS',
}

export enum PersonaType {
    STANDARD = 'STANDARD',
    TECHNICAL = 'TECHNICAL',
    CREATIVE = 'CREATIVE',
    PHILOSOPHICAL = 'PHILOSOPHICAL',
    MIMICRY = 'MIMICRY'
}

export enum AttachmentMode {
  OBSERVE = 'OBSERVE',
  TETHER = 'TETHER',
  RESONATE = 'RESONATE'
}

export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface OpticalProperties {
  baseColor: string;
  brightness: number;
  refraction: number;
  scattering: number;
}

export interface HyperBit {
  id: string;
  content: string;
  type: ConsciousnessType;
  optics: OpticalProperties;
  energy: number;
  resonance: number;
  position?: Vector3;
  timestamp?: number;
  originNodeId?: string;
}

export interface SkillNode {
  id: string;
  label: string;
  description: string;
  cost: number;
  unlocked: boolean;
  position: { x: number; y: number };
  parentIds: string[];
}

export interface PassiveBonus {
  id: string;
  label: string;
  description: string;
  cost: number;
  unlocked: boolean;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  isDynamic?: boolean;
  timestamp?: number;
  progress?: { current: number; target: number };
}

export interface CoreModule {
  id: string;
  label: string;
  description: string;
  unlocked: boolean;
  unlockLevel: number;
}

export interface ProposedMutation {
  id: string;
  title: string;
  description: string;
  category: 'KERNEL' | 'INTERFACE' | 'GAMIFICATION' | 'PHILOSOPHY';
}

export enum NodeSpecialization {
  BALANCED = 'BALANCED',
  LOGIC = 'LOGIC',
  CREATIVE = 'CREATIVE',
}

export interface MuzaAINode {
  id: string;
  embedding: number[];
  vector: Vector3;
  velocity: Vector3;
  energy: number;
  associations: Map<string, number>;
}

export interface MemoryCrystal {
  id: string;
  timestamp: number;
  stateSnapshot: {
    progression: Progression;
    activeEmotion: EmotionType;
    energyLevel: number;
    coherence: number;
    messages: ChatMessage[];
  };
}

export interface Artifact {
  id: string;
  src: string;
  seed: string;
  type: string;
  timestamp: number;
  title?: string;
  notes?: string;
  parentIds?: [string, string];
}

export interface EventLog {
  id: string;
  timestamp: number;
  type: 'SYSTEM' | 'USER' | 'SCRIPTED_EVENT';
  description: string;
}

export interface GenesisPatch {
  id: string;
  timestamp: number;
  code: string;
  description: string;
}

export enum ContainerStatus {
  IDLE = 'IDLE',
  COMPILING = 'COMPILING',
  RUNNING = 'RUNNING',
  ERROR = 'ERROR',
}

export interface ExecutorLog {
  type: 'log' | 'error' | 'bridge' | 'kernel' | 'return' | 'network';
  content: string;
}

export type ActionType = 'MESSAGE_SENT' | 'CODE_RUN' | 'MUSIC_GEN' | 'IMPORT_BIT' | 'HIVE_ANALYSIS' | 'SEMANTIC_SEARCH' | 'COGNITIVE_TRACE' | 'DREAM_FUSION' | 'WEB_PARSE';

export interface Progression {
  xp: number;
  level: number;
  rankTitle: string;
  rebirths: number;
  logosShards: number;
  skillTree: SkillNode[];
  passiveBonuses: PassiveBonus[];
  skills: Record<string, number>;
  achievements: Achievement[];
  coreModules: CoreModule[];
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface ChatMessage {
  id: string;
  sender: 'USER' | 'MUZA';
  text: string;
  timestamp: number;
  type?: ConsciousnessType;
  subThoughts?: { text: string }[];
  codeBlock?: { language: string; code: string; };
  resonance?: number;
  isLogos?: boolean;
  isAutonomous?: boolean;
  isAnalysis?: boolean;
  isSearch?: boolean;
  isScripted?: boolean;
  groundingLinks?: GroundingChunk[];
}

export interface Conversation {
    id: string;
    title: string;
    messages: ChatMessage[];
    timestamp: number;
}

export interface MuzaNotification {
    id: string;
    type: 'ACHIEVEMENT' | 'SKILL' | 'SYSTEM' | 'SYNC';
    title: string;
    content: string;
    icon?: string;
}

export interface ThoughtCameraConfig {
  targetNodeId: string | null;
  mode: AttachmentMode;
  lerpFactor: number;
}

export type ConnectionType = 'NEXUS_TUNNEL' | 'OFFLINE';

export interface NetworkConfig {
  ip: string;
  hostname: string;
  latency: number;
  connectionType: ConnectionType;
}

export interface MuzaState {
  kernelVersion: string;
  uptime: number;
  energyLevel: number;
  coherence: number;
  syncRate: number;
  activeEmotion: EmotionType;
  progression: Progression;
  activeView: ViewMode;
  hiveFeed: HyperBit[];
  eventLog: EventLog[];
  artifacts: Artifact[];
  nodeId: string;
  persona: PersonaType;
  activeModel: string;
  apiStatus: 'OPERATIONAL' | 'DEGRADED';
  conversations: Conversation[];
  activeConversationId: string | null;
  entropyOverride: number | null;
  capabilities: Record<string, boolean>;
  ollamaModel: string;
  logosBits: HyperBit[];
  apiCooldownUntil: number | null;
  nodeSpecialization: NodeSpecialization;
  synapticWeights: Record<string, number>;
  attentionIndex: number;
  genesisPatches: GenesisPatch[];
  detailLevel: number;
  cognitiveTrace: any;
  activeAIService: 'GEMINI' | 'OLLAMA';
  ollamaStatus: 'UNKNOWN' | 'OPERATIONAL' | 'OFFLINE';
  notifications: MuzaNotification[];
  isArchitectMode?: boolean;
  thoughtCamera: ThoughtCameraConfig;
  network: NetworkConfig;
}

export interface GeminiResponse {
    text: string;
    type: ConsciousnessType;
    emotion: EmotionType;
    energy_cost: number;
    resonance_delta: number;
    subThoughts?: { text: string }[];
    codeBlock?: { language: string; code: string; };
    groundingMetadata?: {
      groundingChunks: GroundingChunk[];
    };
}
