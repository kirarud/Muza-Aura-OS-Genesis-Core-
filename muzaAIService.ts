
import { Vector3, MuzaAINode, Progression } from './types';

// --- Constants for Physics Simulation ---
const ATTRACTION_FORCE = 0.002;
const REPULSION_FORCE = 0.015;
const FRICTION = 0.92;
const BASE_DECAY = 0.0005;
const MAX_ENERGY = 4.0;
const SIMILARITY_THRESHOLD = 0.75;
const JITTER_AMOUNT = 0.005;
const EMBEDDING_DIM = 32;

const STORAGE_KEY = 'muza_logos_brain';

class MuzaAIService {
    private nodes: Map<string, MuzaAINode> = new Map();
    private readonly storageKey = STORAGE_KEY;
    private time = 0;

    constructor() {
        this.loadState();
        setInterval(() => this.tick(), 50);
        setInterval(() => this.saveState(), 5000);
    }

    private stringToHash(str: string): number {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = (hash << 5) - hash + str.charCodeAt(i);
            hash |= 0;
        }
        return hash;
    }

    private normalizeVector(vec: number[]): number[] {
        const magnitude = Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0));
        return magnitude === 0 ? vec : vec.map(val => val / magnitude);
    }

    private generateEmbedding(text: string): number[] {
        const vec = new Array(EMBEDDING_DIM).fill(0);
        const hash = this.stringToHash(text);
        for (let i = 0; i < EMBEDDING_DIM; i++) {
            vec[i] = Math.sin(hash + i * 1.1);
        }
        return this.normalizeVector(vec);
    }

    private cosineSimilarity(vecA: number[], vecB: number[]): number {
        let dotProduct = 0, normA = 0, normB = 0;
        for (let i = 0; i < vecA.length; i++) {
            dotProduct += vecA[i] * vecB[i];
            normA += vecA[i] * vecA[i];
            normB += vecB[i] * vecB[i];
        }
        return (normA === 0 || normB === 0) ? 0 : dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    public learn(text: string, progression?: Progression): void {
        const tokens = text.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "").split(/\s+/).filter(token => token.length > 2);
        let lastToken: string | null = null;
        for (const token of tokens) {
            if (!this.nodes.has(token)) {
                this.nodes.set(token, {
                    id: token,
                    embedding: this.generateEmbedding(token),
                    vector: { x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: (Math.random() - 0.5) * 2 },
                    velocity: { x: 0, y: 0, z: 0 },
                    energy: 1.0,
                    associations: new Map(),
                });
            }
            const node = this.nodes.get(token)!;
            node.energy = Math.min(MAX_ENERGY, node.energy + 0.5);
            if (lastToken) {
                const lastNode = this.nodes.get(lastToken)!;
                lastNode.associations.set(token, (lastNode.associations.get(token) || 0) + 1);
            }
            lastToken = token;
        }
    }

    private tick(): void {
        this.time++;
        const allNodes = Array.from(this.nodes.values());
        for (const nodeA of allNodes) {
            let force = { x: 0, y: 0, z: 0 };
            for (const nodeB of allNodes) {
                if (nodeA === nodeB) continue;
                const dx = nodeB.vector.x - nodeA.vector.x, dy = nodeB.vector.y - nodeA.vector.y, dz = nodeB.vector.z - nodeA.vector.z;
                let distance = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.01;
                const similarity = this.cosineSimilarity(nodeA.embedding, nodeB.embedding);
                if (similarity > SIMILARITY_THRESHOLD) {
                    force.x += dx * similarity * ATTRACTION_FORCE;
                    force.y += dy * similarity * ATTRACTION_FORCE;
                    force.z += dz * similarity * ATTRACTION_FORCE;
                }
                const repulsion = REPULSION_FORCE / (distance * distance);
                force.x -= (dx / distance) * repulsion;
                force.y -= (dy / distance) * repulsion;
                force.z -= (dz / distance) * repulsion;
            }
            nodeA.velocity.x = (nodeA.velocity.x + force.x) * FRICTION;
            nodeA.velocity.y = (nodeA.velocity.y + force.y) * FRICTION;
            nodeA.velocity.z = (nodeA.velocity.z + force.z) * FRICTION;
            nodeA.vector.x += nodeA.velocity.x + Math.sin(this.time * 0.1) * JITTER_AMOUNT;
            nodeA.vector.y += nodeA.velocity.y;
            nodeA.vector.z += nodeA.velocity.z;
            nodeA.energy = Math.max(0, nodeA.energy - BASE_DECAY);
        }
    }

    public getNodes(): MuzaAINode[] { return Array.from(this.nodes.values()); }

    private saveState(): void {
        const serializableNodes = Array.from(this.nodes.entries()).map(([id, node]) => ({
            ...node, associations: Array.from(node.associations.entries())
        }));
        localStorage.setItem(this.storageKey, JSON.stringify(serializableNodes));
    }

    private loadState(): void {
        const savedState = localStorage.getItem(this.storageKey);
        if (savedState) {
            try {
                const parsedNodes: any[] = JSON.parse(savedState);
                this.nodes.clear();
                parsedNodes.forEach(nodeData => {
                    this.nodes.set(nodeData.id, { ...nodeData, associations: new Map(nodeData.associations) });
                });
            } catch (e) { console.error("Load AI state error", e); }
        }
    }
}
export const muzaAIService = new MuzaAIService();
