/**
 * toolInterface.js
 * Standard wrapper for executing tools with Safety and Metrics.
 */

import { ToolRegistry } from './toolRegistry.js';
import { ToolSafety } from './toolSafety.js';
import { ToolMetrics } from './toolMetrics.js';

export const ToolInterface = {
    async execute(toolName, args, implementationFn) {
        const toolDef = ToolRegistry.get(toolName);
        if (!toolDef) {
            throw new Error(`Tool '${toolName}' not found in registry.`);
        }

        // 1. Safety Check
        const safety = ToolSafety.validate(toolDef, args);
        if (!safety.safe) {
            ToolMetrics.recordUsage(toolName, false, 0);
            throw new Error(`Safety Violation: ${safety.reason}`);
        }

        // 2. Execution
        const start = Date.now();
        try {
            console.log(`▶️ [ToolRun] Executing ${toolName}...`);
            const result = await implementationFn(args);
            const duration = Date.now() - start;

            // 3. Metrics
            ToolMetrics.recordUsage(toolName, true, duration);
            return result;
        } catch (error) {
            const duration = Date.now() - start;
            ToolMetrics.recordUsage(toolName, false, duration);
            throw error;
        }
    }
};
