/**
 * memory.js
 * Bridge to the Python FAISS Memory Service.
 */

const MEMORY_SERVICE_URL = 'http://localhost:8100';

export const Memory = {
    /**
     * Search the vector memory.
     * @param {string} query 
     * @param {number} topK 
     * @returns {Promise<Array>}
     */
    async search(query, topK = 3) {
        try {
            const response = await fetch(`${MEMORY_SERVICE_URL}/memory/search`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query, top_k: topK })
            });

            if (!response.ok) {
                throw new Error(`Memory Service Error: ${response.statusText}`);
            }

            const data = await response.json();
            return data.results || [];
        } catch (error) {
            console.error("❌ [Memory] Search failed:", error.message);
            return []; // Fail gracefully
        }
    },

    /**
     * Add a new entry to vector memory.
     * @param {string} text 
     * @param {object} metadata 
     * @returns {Promise<boolean>}
     */
    async add(text, metadata = {}) {
        try {
            const response = await fetch(`${MEMORY_SERVICE_URL}/memory/add`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text, metadata })
            });

            if (!response.ok) {
                throw new Error(`Memory Service Error: ${response.statusText}`);
            }

            const data = await response.json();
            return data.status === 'success';
        } catch (error) {
            console.error("❌ [Memory] Add failed:", error.message);
            return false;
        }
    }
};
