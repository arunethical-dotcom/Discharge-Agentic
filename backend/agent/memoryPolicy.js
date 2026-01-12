/**
 * memoryPolicy.js
 * Decides whether to persist information to long-term memory.
 */

import { callLLM } from '../llm/ollamaAdapter.js';

const SYSTEM_PROMPT = `You are a Memory Archivist.
Decide if the given text is worth saving to long-term vector memory.
- SAVE: Personal facts, preferences, medical history, important task results.
- DISCARD: Small talk, greetings, transient status updates, trivial logic.

OUTPUT JSON:
{
  "shouldSave": true/false,
  "reason": "Why?"
}`;

export const MemoryPolicy = {
    async evaluate(text) {
        if (!text || text.length < 10) return { shouldSave: false, reason: "Too short" };

        const prompt = `TEXT TO ANALYZE: "${text}"`;

        try {
            const response = await callLLM(prompt, {
                systemPrompt: SYSTEM_PROMPT,
                jsonMode: true,
                temperature: 0.0
            });
            return JSON.parse(response);
        } catch (error) {
            // Default to saving if unsure to prevent data loss
            return { shouldSave: true, reason: "Policy check failed, defaulting to save." };
        }
    }
};
