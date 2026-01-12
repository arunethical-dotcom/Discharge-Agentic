/**
 * BaseAgent.js
 * The abstract base class that all agents must extend.
 */
import agentRegistry from '../AgentRegistry.js';
import messageBus from '../AgentMessageBus.js';

class BaseAgent {
    constructor(name, role, description) {
        this.name = name;
        this.role = role;
        this.description = description;

        // Auto-register
        agentRegistry.register(this);
    }

    /**
     * Main execution method. Must be implemented by subclasses.
     * @param {Object} task - The task to perform
     * @param {Object} context - Shared context
     */
    async execute(task, context) {
        throw new Error(`Agent ${this.name} must implement execute()`);
    }

    /**
     * Helper to send messages
     */
    async sendMessage(toName, content, type = 'inform') {
        const toAgent = agentRegistry.getAgent(toName);
        if (!toAgent) throw new Error(`Agent ${toName} not found.`);
        return messageBus.send(toAgent, this, content, type);
    }

    /**
     * Helper to log activities
     */
    log(message) {
        console.log(`[${this.role}] ${this.name}: ${message}`);
    }
}

export default BaseAgent;
