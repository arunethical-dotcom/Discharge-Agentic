/**
 * toolManager.js
 * Agent-facing API for discovering and using tools.
 */

import { ToolRegistry } from './toolRegistry.js';
import { ToolInterface } from './toolInterface.js';
import { callLLM } from '../../llm/ollamaAdapter.js';
import { ToolOptimization } from '../selfImprovement/toolOptimization.js';
import { DomainFilter } from '../domainFilter.js';

// Implementations map
const implementations = new Map();

export const ToolManager = {
    registerTool(toolDef, implementationFn) {
        ToolRegistry.register(toolDef);
        implementations.set(toolDef.tool_name, implementationFn);
    },

    async discoverTools(intent) {
        // Enforce domain check on tool intent
        const domain = await DomainFilter.check(intent);
        if (!domain.inDomain) {
            console.warn(`🛑 [ToolManager] Intent rejected: Out of medical domain.`);
            return "None (Domain violation)";
        }

        await ToolOptimization.load();
        const tools = ToolRegistry.list();

        const summaries = tools.map(t => {
            const score = ToolOptimization.getPreference(t.tool_name);
            const tag = score > 1.2 ? "(HIGHLY RELIABLE)" : (score < 0.8 ? "(UNRELIABLE)" : "");
            return `- ${t.tool_name} ${tag}: ${t.description}`;
        }).join('\n');

        const prompt = `Available Tools:
${summaries}

User Intent: "${intent}"

Which tool name is best? Return ONLY the name. If none, return "None".`;

        const bestTool = await callLLM(prompt, { temperature: 0 });
        return bestTool.trim();
    },

    async useTool(toolName, args) {
        const implementation = implementations.get(toolName);
        if (!implementation) {
            return `Error: Implementation for '${toolName}' missing.`;
        }
        return await ToolInterface.execute(toolName, args, implementation);
    }
};
