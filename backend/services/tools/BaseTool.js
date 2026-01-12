/**
 * BaseTool.js
 * The universal interface for all agentic tools.
 */
class BaseTool {
    constructor(name, description) {
        this.name = name;
        this.description = description;
    }

    /**
     * Executes the tool logic.
     * @param {Object} input - Standardized tool input.
     * @param {Object} context - Shared context from the router.
     */
    async execute(input, context) {
        throw new Error(`execute() not implemented for tool: ${this.name}`);
    }

    /**
     * Validates input before execution.
     */
    validate(input) {
        return true;
    }

    /**
     * Handles tool-specific failures.
     */
    async handleFailure(error, input) {
        console.error(`[Tool:${this.name}] Failure:`, error.message);
        throw error;
    }

    /**
     * Standardizes the tool output.
     */
    formatOutput(content, metadata = {}) {
        return {
            tool: this.name,
            content,
            metadata,
            timestamp: new Date().toISOString()
        };
    }
}

export default BaseTool;
