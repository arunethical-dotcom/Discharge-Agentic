/**
 * toolRegistry.js
 * Central catalog of available tools.
 */

const tools = new Map();

export const ToolRegistry = {
    register(toolDef) {
        if (!toolDef.tool_name) throw new Error("Tool definition missing 'tool_name'");

        console.log(`🛠️ [Registry] Registering tool: ${toolDef.tool_name} (v${toolDef.version || '1.0'})`);
        tools.set(toolDef.tool_name, {
            ...toolDef,
            registeredAt: new Date().toISOString()
        });
    },

    get(toolName) {
        return tools.get(toolName);
    },

    list() {
        return Array.from(tools.values());
    }
};
