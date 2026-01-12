/**
 * SMSAdapter.js
 * Mock adapter for SMS (Twilio/Vonage).
 */
import NotificationAdapter from './NotificationAdapter.js';

class SMSAdapter extends NotificationAdapter {
    constructor() {
        super('SMS');
    }

    async send(recipient, content, metadata = {}) {
        this.log(`Sending to ${recipient}...`);

        // Mock network delay
        await new Promise(resolve => setTimeout(resolve, 50));

        this.log(`✅ SENT: "${content}"`);

        return { success: true, messageId: `sms-${Date.now()}` };
    }
}

export default new SMSAdapter();
