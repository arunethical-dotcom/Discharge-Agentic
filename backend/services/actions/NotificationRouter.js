/**
 * NotificationRouter.js
 * Routes reminders to appropriate channels and handles delivery.
 */

class NotificationRouter {
    constructor() {
        this.deliveryLog = [];
        this.supportedChannels = ['in-app', 'email', 'sms', 'push'];
    }

    /**
     * Routes a reminder to the appropriate channel(s)
     */
    async route(reminder, userProfile = {}) {
        console.log(`[NotificationRouter] Routing reminder ${reminder.id}...`);

        const channels = this.determineChannels(reminder, userProfile);
        const results = [];

        for (const channel of channels) {
            try {
                const result = await this.sendToChannel(reminder, channel, userProfile);
                results.push(result);

                this.logDelivery({
                    reminderId: reminder.id,
                    channel,
                    status: 'sent',
                    timestamp: new Date().toISOString()
                });
            } catch (error) {
                console.error(`[NotificationRouter] Failed to send via ${channel}:`, error.message);

                this.logDelivery({
                    reminderId: reminder.id,
                    channel,
                    status: 'failed',
                    error: error.message,
                    timestamp: new Date().toISOString()
                });
            }
        }

        return {
            reminderId: reminder.id,
            channels,
            results,
            success: results.some(r => r.success)
        };
    }

    /**
     * Determines which channels to use based on priority and user preferences
     */
    determineChannels(reminder, userProfile) {
        const channels = [];

        // Always use in-app
        channels.push('in-app');

        // Use preferences if available
        if (userProfile.preferences?.notificationChannels) {
            channels.push(...userProfile.preferences.notificationChannels);
        } else {
            // Default based on priority
            if (reminder.priority === 'critical' || reminder.priority === 'high') {
                channels.push('push', 'sms');
            } else {
                channels.push('push');
            }
        }

        // Deduplicate
        return [...new Set(channels)];
    }

    /**
     * Sends notification to a specific channel
     */
    async sendToChannel(reminder, channel, userProfile) {
        const message = this.formatMessage(reminder, userProfile);

        switch (channel) {
            case 'in-app':
                return this.sendInApp(reminder, message);
            case 'email':
                return this.sendEmail(reminder, message, userProfile);
            case 'sms':
                return this.sendSMS(reminder, message, userProfile);
            case 'push':
                return this.sendPush(reminder, message, userProfile);
            default:
                throw new Error(`Unsupported channel: ${channel}`);
        }
    }

    /**
     * Formats reminder message based on tone and user preferences
     */
    formatMessage(reminder, userProfile) {
        const tone = reminder.tone || 'supportive';

        let prefix = '';
        if (tone === 'gentle') {
            prefix = '💙 Gentle reminder: ';
        } else if (tone === 'supportive') {
            prefix = '✨ ';
        } else if (tone === 'direct') {
            prefix = '⏰ ';
        }

        const message = {
            title: `${prefix}${reminder.title}`,
            body: reminder.description,
            priority: reminder.priority,
            actions: [
                { id: 'acknowledge', label: 'Done ✓' },
                { id: 'snooze', label: 'Snooze 15 min' },
                { id: 'skip', label: 'Skip' }
            ]
        };

        // Adapt for accessibility
        if (userProfile.accessibility?.screenReaderOptimized) {
            message.title = `[REMINDER] ${reminder.title}`;
            message.body = `Action required: ${reminder.description}`;
        }

        return message;
    }

    /**
     * In-app notification (stored for UI to fetch)
     */
    async sendInApp(reminder, message) {
        // In a real system, this would push to a notification queue/database
        console.log(`[NotificationRouter] In-app notification: ${message.title}`);

        return {
            channel: 'in-app',
            success: true,
            message
        };
    }

    /**
     * Email notification (stub - would integrate with email service)
     */
    async sendEmail(reminder, message, userProfile) {
        // In production, integrate with SendGrid, AWS SES, etc.
        console.log(`[NotificationRouter] Email notification to ${userProfile.email || 'user'}: ${message.title}`);

        // Stub implementation
        return {
            channel: 'email',
            success: true,
            message,
            note: 'Email service not configured (stub)'
        };
    }

    /**
     * SMS notification (stub - would integrate with Twilio, etc.)
     */
    async sendSMS(reminder, message, userProfile) {
        // In production, integrate with Twilio, AWS SNS, etc.
        console.log(`[NotificationRouter] SMS notification to ${userProfile.phone || 'user'}: ${message.title}`);

        // Stub implementation
        return {
            channel: 'sms',
            success: true,
            message,
            note: 'SMS service not configured (stub)'
        };
    }

    /**
     * Push notification (stub - would integrate with FCM, APNS, etc.)
     */
    async sendPush(reminder, message, userProfile) {
        // In production, integrate with Firebase Cloud Messaging, Apple Push Notification Service, etc.
        console.log(`[NotificationRouter] Push notification: ${message.title}`);

        // Stub implementation
        return {
            channel: 'push',
            success: true,
            message,
            note: 'Push service not configured (stub)'
        };
    }

    /**
     * Logs delivery attempt
     */
    logDelivery(logEntry) {
        this.deliveryLog.push(logEntry);

        // In production, persist to database
        if (this.deliveryLog.length > 1000) {
            this.deliveryLog = this.deliveryLog.slice(-500); // Keep last 500
        }
    }

    /**
     * Gets delivery history for a reminder
     */
    getDeliveryHistory(reminderId) {
        return this.deliveryLog.filter(log => log.reminderId === reminderId);
    }

    /**
     * Retries failed deliveries
     */
    async retryFailed(reminderId, maxRetries = 3) {
        const failedDeliveries = this.deliveryLog.filter(
            log => log.reminderId === reminderId && log.status === 'failed'
        );

        for (const delivery of failedDeliveries) {
            if ((delivery.retryCount || 0) < maxRetries) {
                console.log(`[NotificationRouter] Retrying ${delivery.channel} for reminder ${reminderId}`);
                // Retry logic would go here
                delivery.retryCount = (delivery.retryCount || 0) + 1;
            }
        }
    }
}

export default new NotificationRouter();
