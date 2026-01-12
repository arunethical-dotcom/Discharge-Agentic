/**
 * tools.js
 * Registry of tools available to the Autonomous Agent.
 */

import { Memory } from './memory.js';
import { callLLM } from '../llm/ollamaAdapter.js';

export const ToolRegistry = {
    /**
     * Search long-term memory for relevant context.
     */
    search_memory: async (input) => {
        console.log(`🔍 [Tool: search_memory] Query: "${input}"`);
        const results = await Memory.search(input);
        if (results.length === 0) return "No relevant memories found.";
        return results.map(r => `[Score: ${r.score.toFixed(2)}] ${r.metadata.text}`).join('\n');
    },

    /**
     * Save information to long-term memory.
     */
    save_memory: async (input) => {
        console.log(`💾 [Tool: save_memory] Saving: "${input}"`);
        // Simple string parsing or expect JSON input? 
        // For robustness, we assume raw text input is the content.
        const success = await Memory.add(input, { source: 'agent_reflection' });
        return success ? "Memory saved successfully." : "Failed to save memory.";
    },

    /**
     * Perform local reasoning or summarization.
     */
    reason_local: async (input) => {
        console.log(`🤔 [Tool: reason_local] Input: "${input.substring(0, 50)}..."`);
        const response = await callLLM(input, {
            temperature: 0.3,
            systemPrompt: "You are an analytical assistant. Analyze the input and provide a concise conclusion."
        });
        return response;
    },

    /**
     * Execute a tool by name.
     */
    async execute(toolName, input) {
        if (this[toolName]) {
            try {
                return await this[toolName](input);
            } catch (error) {
                return `Error executing ${toolName}: ${error.message}`;
            }
        }
        return `Tool '${toolName}' not found.`;
    },

    /**
     * Add a long-term goal.
     */
    add_goal: async (input) => {
        // Dynamic import to avoid circular dependency if tools imported into goalManager
        const { GoalManager } = await import('./goalManager.js');
        await GoalManager.init();
        const id = await GoalManager.addGoal(input);
        return `Goal added with ID: ${id}`;
    }
};
