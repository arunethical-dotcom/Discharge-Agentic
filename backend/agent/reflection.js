/**
 * reflection.js
 * Enables the agent to critique its own actions and outcomes.
 */

import { callLLM } from '../llm/ollamaAdapter.js';

const SYSTEM_PROMPT = `You are a critical reviewer for an autonomous agent.
Analyze the provided Goal, Action, and Outcome. 
Determine if the action was successful and if the outcome is sufficient.

OUTPUT JSON FORMAT:
{
  "success": true/false,
  "critique": "Brief explanation of what went right or wrong.",
  "shouldReplan": true/false
}

Criteria for failure:
- Tool execution errors
- Empty or irrelevant output
- Answer doesn't match the goal
- Hallucinated information`;

export const Reflection = {
    async reflect(goal, action, outcome) {
        const prompt = `GOAL: ${goal}
ACTION: ${action}
OUTCOME: ${outcome}

Did this step succeed?`;

        try {
            const response = await callLLM(prompt, {
                systemPrompt: SYSTEM_PROMPT,
                jsonMode: true,
                temperature: 0.1
            });

            return JSON.parse(response);
        } catch (error) {
            console.error("❌ [Reflection] Analysis failed:", error.message);
            // Default to assuming success to avoid loops if reflection itself fails
            return { success: true, critique: "Reflection failed.", shouldReplan: false };
        }
    }
};
