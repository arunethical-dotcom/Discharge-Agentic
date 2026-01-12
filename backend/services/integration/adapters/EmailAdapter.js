/**
 * EmailAdapter.js
 * Mock adapter for Email (SMTP/SendGrid).
 */
import NotificationAdapter from './NotificationAdapter.js';

class EmailAdapter extends NotificationAdapter {
    constructor() {
        super('Email');
    }

    async send(recipient, content, metadata = {}) {
        const subject = metadata.subject || 'Healthcare Alert';
        this.log(`Sending to ${recipient} [Subject: ${subject}]...`);

        // Mock network delay
        await new Promise(resolve => setTimeout(resolve, 100));

        this.log(`✅ SENT Body: "${content.substring(0, 50)}..."`);

        return { success: true, messageId: `email-${Date.now()}` };
    }
}

export default new EmailAdapter();
