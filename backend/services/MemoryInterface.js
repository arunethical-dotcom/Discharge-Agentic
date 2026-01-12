/**
 * MemoryInterface.js
 * Provides a clean interface for the Brain to interact with STM and LTM.
 */
import memoryService from './memoryService.js';

class MemoryInterface {
    /**
     * Retrieves short-term memory (session history).
     */
    async getShortTermMemory(sessionId) {
        const session = memoryService.getOrCreateSession(sessionId);
        return session.history || [];
    }

    /**
     * Retrieves long-term memory (relevant patient facts).
     */
    async getLongTermMemory(sessionId, query) {
        // Use memoryService's retrieveFacts which handles vector search/filtering
        return await memoryService.retrieveFacts(query, { sessionId });
    }

    /**
     * Commits a new fact to long-term memory.
     */
    async remember(sessionId, fact) {
        console.log(`[Memory] Remembering: "${fact.substring(0, 30)}..."`);
        await memoryService.addFact(fact, { sessionId });
    }

    /**
     * Updates session status.
     */
    async updateSession(sessionId, updates) {
        const session = memoryService.getOrCreateSession(sessionId);
        Object.assign(session, updates);
    }
}

export default new MemoryInterface();
