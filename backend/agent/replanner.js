/**
 * replanner.js
 * Generates corrected plans based on critiques.
 */

import { callLLM } from '../llm/ollamaAdapter.js';

const SYSTEM_PROMPT = `You are an Agent Rep-lanner.
The previous plan failed or was insufficient.
Use the goal and the critique to generate a BETTER plan.

OUTPUT JSON FORMAT:
[
  { "action": "tool_name", "input": "corrected_input" }
]

CRITICAL: Output ONLY valid JSON array of steps.`;

export const Replanner = {
    async replan(goal, history, critique) {
        const prompt = `GOAL: ${goal}
HISTORY:
${history}

CRITIQUE: ${critique}

Create a fixed plan.`;

        try {
            const response = await callLLM(prompt, {
                systemPrompt: SYSTEM_PROMPT,
                jsonMode: true,
                temperature: 0.2
            });

            let cleaned = response.trim();
            if (cleaned.startsWith('```json')) cleaned = cleaned.replace(/```json/g, '').replace(/```/g, '');

            return JSON.parse(cleaned);
        } catch (error) {
            console.error("❌ [Replanner] Replanning failed:", error.message);
            return null; // Controller should handle null as a critical failure
        }
    }
};
