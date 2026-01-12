/**
 * AgentRegistry.js
 * Service discovery and management for the Multi-Agent System.
 */

class AgentRegistry {
    constructor() {
        this.agents = new Map();
    }

    /**
     * Registers an agent instance
     * @param {Object} agent - The agent instance
     */
    register(agent) {
        if (!agent.name || !agent.role) {
            throw new Error('Agents must have a name and role to register.');
        }

        console.log(`[AgentRegistry] Registering agent: ${agent.name} (${agent.role})`);
        this.agents.set(agent.name, agent);
    }

    /**
     * Gets an agent by name
     */
    getAgent(name) {
        return this.agents.get(name);
    }

    /**
     * Gets all agents with a specific role
     */
    getAgentsByRole(role) {
        const results = [];
        for (const agent of this.agents.values()) {
            if (agent.role === role) {
                results.push(agent);
            }
        }
        return results;
    }

    /**
     * Returns all registered agents
     */
    getAllAgents() {
        return Array.from(this.agents.values());
    }
}

export default new AgentRegistry();
