/**
 * knowledgeReasoner.js
 * Performs long-term reasoning to derive new strategies.
 */

import { callLLM } from '../../llm/ollamaAdapter.js';

export const KnowledgeReasoner = {
    async reason(state) {
        console.log(`⚖️ [KnowledgeReasoner] Performing analysis...`);

        const prompt = `You are the Brain of the Knowledge OS.
State:
- Heuristics: ${state.heuristics.length}
- Gaps: ${state.gaps.length}

What strategic advice do you have for future sessions?
Return a short, punchy sentence.`;

        try {
            const advice = await callLLM(prompt, { temperature: 0.3 });
            return advice;
        } catch (error) {
            console.warn("⚠️ [Reasoner] Failed:", error.message);
            return "Consolidate existing knowledge before expanding.";
        }
    }
};
