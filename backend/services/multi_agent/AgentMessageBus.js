/**
 * AgentMessageBus.js
 * Facilitates communication between agents.
 * Supports direct messaging and broadcasting.
 */

class AgentMessageBus {
    constructor() {
        this.listeners = new Map(); // topic -> [callbacks]
        this.history = [];
    }

    /**
     * Sends a direct message from one agent to another
     */
    async send(to, from, content, type = 'inform') {
        // In a real distributed system, this would be a network call.
        // Here, we simulate it by finding the agent in the registry (or just expecting the caller to know).
        // For simplicity in this monolithic refactor, we usually call methods directly,
        // but this Bus provides the *trace* and *audit* layer for inter-agent comms.

        const message = {
            id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            timestamp: new Date().toISOString(),
            from: from.name,
            to: to.name,
            type,
            content
        };

        this.history.push(message);
        console.log(`[MessageBus] ${from.name} -> ${to.name}: [${type}]`); // Summary log

        return message;
    }

    /**
     * Broadcasts a message to all subscribers of a topic
     */
    subscribe(topic, callback) {
        if (!this.listeners.has(topic)) {
            this.listeners.set(topic, []);
        }
        this.listeners.get(topic).push(callback);
    }

    publish(topic, content, from) {
        const message = {
            timestamp: new Date().toISOString(),
            topic,
            from: from.name,
            content
        };

        console.log(`[MessageBus] Broadcast on [${topic}] from ${from.name}`);

        if (this.listeners.has(topic)) {
            this.listeners.get(topic).forEach(cb => cb(message));
        }

        this.history.push({ ...message, type: 'broadcast' });
    }

    getHistory() {
        return this.history;
    }
}

export default new AgentMessageBus();
