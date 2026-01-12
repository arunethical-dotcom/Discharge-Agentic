/**
 * taskDecomposer.js
 * Breaks down high-level goals into managing sub-tasks.
 */

import { callLLM } from '../llm/ollamaAdapter.js';

const SYSTEM_PROMPT = `You are a Lead Project Manager.
Break down the User's Goal into a checklist of sequential, clear sub-tasks.
Return JSON ONLY.

FORMAT:
{
  "tasks": [
    "1. Research X",
    "2. Write Y",
    "3. Review Z"
  ]
}`;

export const TaskDecomposer = {
    async decompose(goal) {
        // If goal is short, don't decompose
        if (goal.length < 20) return null;

        const prompt = `GOAL: ${goal}\n\nCreate a task list.`;

        try {
            const response = await callLLM(prompt, {
                systemPrompt: SYSTEM_PROMPT,
                jsonMode: true,
                temperature: 0.1
            });
            const data = JSON.parse(response);
            return data.tasks || null;
        } catch (error) {
            console.error("❌ [Decomposer] Failed:", error.message);
            return null;
        }
    }
};
