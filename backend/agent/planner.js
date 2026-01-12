/**
 * planner.js
 * Generates plans and chooses tools using Local LLM.
 */

import { callLLM } from '../llm/ollamaAdapter.js';

const SYSTEM_PROMPT = `You are an Autonomous Agent Planner.
Your goal is to achieve the user's objective by creating a step-by-step plan.
You have access to the following tools:
- search_memory(query): Retrieve relevant long-term knowledge.
- save_memory(text): Persist important information.
- reason_local(text): Analyze data or answer questions using your own knowledge.

INSTRUCTIONS:
1. Analyze the user's goal and the current state (observations).
2. Decide the next best Step.
3. OUTPUT A JSON ARRAY of steps.

FORMAT:
[
  { "action": "tool_name", "input": "tool_argument" },
  { "action": "tool_name", "input": "tool_argument" }
]

If the goal is achieved, use a special action:
{ "action": "final_answer", "input": "The final response to the user." }

CRITICAL: Output ONLY valid JSON. No markdown, no explanations outside JSON.`;

export const Planner = {
    async plan(state) {
        const { goal, observations, shortTermMemory } = state;

        // Construct context for the LLM
        let prompt = `GOAL: ${goal}\n\n`;

        if (state.observations.length > 0) {
            prompt += `HISTORY:\n${state.getHistory()}\n\n`;
        }

        prompt += `What should be done next? Return JSON.`;

        try {
            const response = await callLLM(prompt, {
                systemPrompt: SYSTEM_PROMPT,
                jsonMode: true,
                temperature: 0.1 // Low temp for reliable planning
            });

            // Parse JSON response
            // Handle potential markdown wrapping from some models
            let cleaned = response.trim();
            if (cleaned.startsWith('```json')) cleaned = cleaned.replace(/```json/g, '').replace(/```/g, '');

            return JSON.parse(cleaned);

        } catch (error) {
            console.error("❌ [Planner] Planning failed:", error);
            // Fallback Plan: Reason about the failure
            return [{ action: "reason_local", input: "Planning failed. Analyze why." }];
        }
    }
};
