/**
 * knowledgeCurator.js
 * Deduplicates and refines accumulated knowledge.
 */

import { callLLM } from '../../llm/ollamaAdapter.js';

export const KnowledgeCurator = {
    async curate(state) {
        if (!state.heuristics || state.heuristics.length < 2) return state.heuristics || [];

        console.log(`🧹 [KnowledgeCurator] Refining ${state.heuristics.length} heuristics...`);

        const prompt = `Review these agent heuristics:
${state.heuristics.join('\n')}

Merge duplicates and contradictory rules into a concise, non-redundant list.
Return ONLY a valid JSON array of strings. Example: ["Rule 1", "Rule 2"]`;

        try {
            const response = await callLLM(prompt, { jsonMode: true, temperature: 0.1 });
            // Attempt to extract JSON array if it's wrapped in text
            const jsonMatch = response.match(/\[.*\]/s);
            const cleanJson = jsonMatch ? jsonMatch[0] : response;
            return JSON.parse(cleanJson);
        } catch (error) {
            console.warn("⚠️ [Curator] Refinement failed. Keeping originals:", error.message);
            return state.heuristics;
        }
    }
};
