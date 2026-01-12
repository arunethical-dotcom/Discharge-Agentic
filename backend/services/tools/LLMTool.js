/**
 * LLMTool.js
 * General-purpose reasoning and text generation tool.
 * Updated to use Local Ollama (Mistral 7B).
 */
import BaseTool from './BaseTool.js';
import { callLLM } from '../llm/ollamaAdapter.js';

class LLMTool extends BaseTool {
    constructor() {
        super('LLMTool', 'General-purpose LLM for reasoning and text generation.');
    }

    async execute(input, context) {
        const { message, prompt, history, file } = input;

        // Combine prompt and message if both exist
        const fullPrompt = prompt ? `${prompt}\n\n${message}` : message;

        // Note: Files are currently ignored as Mistral 7B is text-only.
        if (file) {
            console.warn('⚠️ [LLMTool] File input detected but local model is text-only. Ignoring file.');
        }

        try {
            // Convert history to text format for context if needed, 
            // but for simple tool use, we might just rely on the prompt.
            // If history is critical, we should serialize it into the prompt.
            let contextPrompt = fullPrompt;
            if (history && history.length > 0) {
                const historyText = history.map(h => `${h.role}: ${h.content}`).join('\n');
                contextPrompt = `Previous Conversation:\n${historyText}\n\nCurrent Request:\n${fullPrompt}`;
            }

            const content = await callLLM(contextPrompt, {
                temperature: 0.7,
                systemPrompt: "You are a helpful AI assistant."
            });

            return this.formatOutput(content);
        } catch (error) {
            return await this.handleFailure(error, input);
        }
    }

    async handleFailure(error, input) {
        console.error("LLMTool Error:", error);
        if (error.message.includes('Ollama API Error')) {
            return this.formatOutput("⚠️ Local AI service failure. Is Ollama running?", { error: error.message });
        }
        throw error;
    }
}

export default new LLMTool();
