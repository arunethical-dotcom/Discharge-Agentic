/**
 * Memory Service
 * Manages Short-Term Memory (STM) and Long-Term Memory (LTM).
 */
import fs from 'fs';
import path from 'path';
import ragService from './ragService.js';
import { v4 as uuidv4 } from 'uuid';

const LTM_PATH = path.join(process.cwd(), 'memoryDb.json');

class MemoryService {
    constructor() {
        this.stm = new Map(); // sessionId -> { context, steps, toolOutputs }
        this.ltm = this.loadLtm();
    }

    loadLtm() {
        if (fs.existsSync(LTM_PATH)) {
            try {
                return JSON.parse(fs.readFileSync(LTM_PATH, 'utf8'));
            } catch (e) {
                console.error('[Memory] Failed to load LTM:', e.message);
                return [];
            }
        }
        return [];
    }

    saveLtm() {
        try {
            fs.writeFileSync(LTM_PATH, JSON.stringify(this.ltm, null, 2));
        } catch (e) {
            console.error('[Memory] Failed to save LTM:', e.message);
        }
    }

    // --- Short-Term Memory (STM) ---

    getOrCreateSession(sessionId) {
        if (!this.stm.has(sessionId)) {
            this.stm.set(sessionId, {
                history: [],
                planState: {},
                toolOutputs: [],
                lastUpdated: new Date()
            });
        }
        return this.stm.get(sessionId);
    }

    updateStm(sessionId, data) {
        const session = this.getOrCreateSession(sessionId);
        Object.assign(session, data);
        session.lastUpdated = new Date();
    }

    /**
     * Clears conversational history but retains critical session state like activePatient.
     */
    clearHistory(sessionId) {
        if (this.stm.has(sessionId)) {
            const session = this.stm.get(sessionId);
            session.history = [];
            console.log(`[Memory] Cleared history for session ${sessionId}. Active Patient: ${session.activePatient}`);
        }
    }

    // --- Long-Term Memory (LTM) ---

    /**
     * Adds a fact to long-term memory
     */
    async addFact(content, metadata = {}) {
        console.log(`[Memory] Adding persistent fact: "${content.substring(0, 30)}..."`);
        const embedding = await ragService.generateEmbedding(content);

        if (embedding) {
            const fact = {
                id: uuidv4(),
                content,
                embedding,
                metadata: {
                    ...metadata,
                    timestamp: new Date().toISOString()
                }
            };
            this.ltm.push(fact);
            this.saveLtm();
            return fact;
        }
        return null;
    }

    /**
     * Retrieves relevant facts from LTM
     */
    async retrieveFacts(query, topK = 2) {
        const queryEmbedding = await ragService.generateEmbedding(query);
        if (!queryEmbedding || this.ltm.length === 0) return [];

        const results = this.ltm.map(item => ({
            ...item,
            similarity: ragService.constructor.cosineSimilarity(queryEmbedding, item.embedding)
        }));

        // Sort and filter by similarity (threshold 0.7 for facts)
        const relevant = results
            .filter(r => r.similarity > 0.7)
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, topK);

        console.log(`[Memory] Retrieved ${relevant.length} facts for query`);
        return relevant;
    }
}

export default new MemoryService();
