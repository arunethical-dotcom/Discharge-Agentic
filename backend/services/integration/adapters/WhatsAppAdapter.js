/**
 * WhatsAppAdapter.js
 * Mock adapter for WhatsApp Business API.
 */
import NotificationAdapter from './NotificationAdapter.js';

class WhatsAppAdapter extends NotificationAdapter {
    constructor() {
        super('WhatsApp');
    }

    async send(recipient, content, metadata = {}) {
        this.log(`Sending to ${recipient}...`);

        // Mock network delay
        await new Promise(resolve => setTimeout(resolve, 50));

        this.log(`✅ SENT: "${content}"`);
        // In real life: axios.post('https://graph.facebook.com/v17.0/messages', ...)

        return { success: true, messageId: `wa-${Date.now()}` };
    }
}

export default new WhatsAppAdapter();
