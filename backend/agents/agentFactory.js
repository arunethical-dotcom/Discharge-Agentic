/**
 * agentFactory.js
 * Definitions and Factory for all specific Agent types.
 */

import { callLLM } from '../llm/ollamaAdapter.js';
import { ToolManager } from './tools/toolManager.js';
import { HeuristicUpdater } from './selfImprovement/heuristicUpdater.js';
import { KnowledgeBase } from './knowledgeOS/knowledgeBase.js';

class BaseAgent {
    constructor(name, role, systemPrompt) {
        this.name = name;
        this.role = role;
        this.systemPrompt = systemPrompt;
    }

    async chat(message, context = "") {
        console.log(`💬 [${this.name}] Thinking...`);
        try {
            // Load Lifelong Knowledge OS State
            const osState = KnowledgeBase.getState();
            const lifelongHeuristics = osState.heuristics || [];
            const strategicAdvice = osState.skills ? osState.skills.filter(s => s.startsWith("[Strategy]")) : [];

            const knowledgeContext = `
LIFELONG KNOWLEDGE OS CONTEXT:
- Past Successes: ${osState.sessions} sessions
- Expert Heuristics: ${lifelongHeuristics.join(', ')}
- Strategic Advice: ${strategicAdvice.join('; ')}
- Known Knowledge Gaps: ${osState.gaps.join(', ')}`;

            const response = await callLLM(message, {
                systemPrompt: `You are the ${this.name} (${this.role}).
YOU ARE A SPECIALIZED MEDICAL DISCHARGE ASSISTANT.
- Your domain is strictly limited to medical records, patient symptoms, and discharge planning.
- If the user asks for anything else (recipes, non-medical coding, etc.), politely decline.
${this.systemPrompt}
${knowledgeContext}
- To find a tool: "ToolManager.discoverTools('intent')"
- To use a tool: "ToolManager.useTool('name', {args})"
CONTEXT: ${context}`,
                temperature: 0.3
            });
            return response;
        } catch (error) {
            console.error(`❌ [${this.name}] Failed:`, error.message);
            return `Error: ${error.message}`;
        }
    }
}

export const AgentFactory = {
    async createAgent(type) {
        await KnowledgeBase.init();
        await HeuristicUpdater.load();

        switch (type) {
            case 'planner':
                return new BaseAgent('PlannerAgent', 'Medical Strategist',
                    "You break medical/discharge goals into tasks. Refuse anything non-medical.");
            case 'research':
                return new BaseAgent('ResearchAgent', 'Medical Investigator',
                    "You gather medical information including clinical facts and patient history.");
            case 'critic':
                return new BaseAgent('CriticAgent', 'Medical Reviewer',
                    "You review medical plans for clinical safety and protocol adherence.");
            case 'execution':
                return new BaseAgent('ExecutionAgent', 'Medical Writer',
                    "You synthesize medical findings into patient-friendly discharge instructions.");
            case 'memory':
                return new BaseAgent('MemoryAgent', 'Medical Librarian',
                    "You manage medical knowledge. Do not store non-medical info.");
            default:
                throw new Error(`Unknown agent type: ${type}`);
        }
    }
};
