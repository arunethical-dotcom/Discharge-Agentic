/**
 * EmergencyFlowController.js
 * Handles critical events by bypassing normal queues and triggering high-priority alerts.
 */
import whatsappAdapter from './adapters/WhatsAppAdapter.js';
import smsAdapter from './adapters/SMSAdapter.js';

class EmergencyFlowController {

    async triggercurrent(userId, context) {
        console.log(`🚨 [EmergencyFlow] CRITICAL ALERT for User ${userId}`);
        console.log(`   Type: ${context.type}`);
        console.log(`   Action: ${context.action}`);

        // bypass offline store -> direct send
        const message = `URGENT MEDICAL ALERT: ${context.type}. ${context.action}. Please contact 911 if severe.`;

        const promises = [
            whatsappAdapter.send(userId, message, { priority: 'high' }),
            smsAdapter.send(userId, message, { priority: 'high' })
        ];

        try {
            await Promise.all(promises);
            console.log(`🚨 [EmergencyFlow] Alerts sent to multiple channels.`);
            return { triggered: true, status: 'sent' };
        } catch (e) {
            console.error(`🚨 [EmergencyFlow] FAILED to send alerts:`, e.message);
            // Fallback?
            return { triggered: true, status: 'failed', error: e.message };
        }
    }
}

export default new EmergencyFlowController();
