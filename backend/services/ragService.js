/**
 * RAG Service
 * Handles chunking, embeddings via Gemini, and local JSON vector storage.
 */
import fs from 'fs';
import path from 'path';
import { embed } from '../llm/ollamaAdapter.js';
import dotenv from 'dotenv';

dotenv.config();

const DB_PATH = path.join(process.cwd(), 'vectorDb.json');

class RagService {
    constructor() {
        this.db = this.loadDb();
    }


    loadDb() {
        if (fs.existsSync(DB_PATH)) {
            try {
                return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
            } catch (e) {
                console.error('[RAG] Failed to load DB:', e.message);
                return [];
            }
        }
        return [];
    }

    saveDb() {
        try {
            fs.writeFileSync(DB_PATH, JSON.stringify(this.db, null, 2));
        } catch (e) {
            console.error('[RAG] Failed to save DB:', e.message);
        }
    }

    /**
     * Chunks text into smaller pieces
     */
    chunkText(text, size = 500, overlap = 50) {
        const chunks = [];
        let i = 0;
        while (i < text.length) {
            chunks.push(text.slice(i, i + size));
            i += size - overlap;
        }
        return chunks;
    }

    /**
     * Generates embedding for a string
     */
    async generateEmbedding(text) {
        try {
            const embedding = await embed(text);
            return embedding;
        } catch (e) {
            console.error('[RAG] Embedding Error:', e.message);
            return null;
        }
    }


    /**
     * Indices a document
     */
    async indexDocument(text, metadata = {}) {
        console.log(`[RAG] Indexing document (${text.length} chars)...`);
        const chunks = this.chunkText(text);

        for (const chunkText of chunks) {
            const embedding = await this.generateEmbedding(chunkText);
            if (embedding) {
                this.db.push({
                    id: Date.now() + Math.random().toString(36).substr(2, 9),
                    text: chunkText,
                    embedding,
                    metadata: {
                        ...metadata,
                        timestamp: new Date().toISOString()
                    }
                });
            }
        }
        this.saveDb();
        console.log(`[RAG] Successfully indexed ${chunks.length} chunks.`);
    }

    /**
     * static Cosine similarity calculation
     */
    static cosineSimilarity(vecA, vecB) {
        const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
        const normA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
        const normB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
        return dotProduct / (normA * normB);
    }

    /**
     * Retrieves top-K relevant chunks for a query
     */
    async retrieve(query, topK = 3, filter = {}) {
        const queryEmbedding = await this.generateEmbedding(query);
        if (!queryEmbedding || this.db.length === 0) return [];

        let candidates = this.db;

        // Apply filters if present
        if (filter && Object.keys(filter).length > 0) {
            candidates = candidates.filter(item => {
                for (const key in filter) {
                    // If the item doesn't have metadata or the key doesn't match, exclude it.
                    // We use strict equality. For patient isolation, this is critical.
                    if (!item.metadata || item.metadata[key] !== filter[key]) {
                        return false;
                    }
                }
                return true;
            });
        }

        if (candidates.length === 0) {
            console.log(`[RAG] No chunks matched filter: ${JSON.stringify(filter)}`);
            return [];
        }

        const results = candidates.map(item => ({
            ...item,
            similarity: RagService.cosineSimilarity(queryEmbedding, item.embedding)
        }));

        // Sort by similarity descending
        results.sort((a, b) => b.similarity - a.similarity);

        console.log(`[RAG] Retrieved ${Math.min(topK, results.length)} relevant chunks for query: "${query.substring(0, 30)}..." (Filter: ${JSON.stringify(filter)})`);
        return results.slice(0, topK);
    }
}

export default new RagService();
