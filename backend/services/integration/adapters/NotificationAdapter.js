/**
 * NotificationAdapter.js
 * Base class for all external communication channels.
 */

class NotificationAdapter {
    constructor(type) {
        this.type = type;
    }

    /**
     * Sends a message through the adapter.
     * @param {string} recipient - The target (phone, email, etc.)
     * @param {string} content - The message body
     * @param {Object} metadata - Extra channel-specific data
     */
    async send(recipient, content, metadata = {}) {
        throw new Error('Adapter must implement send()');
    }

    log(message) {
        console.log(`[Adapter:${this.type}] ${message}`);
    }
}

export default NotificationAdapter;
