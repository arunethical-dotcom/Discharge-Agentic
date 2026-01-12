/**
 * ReminderEngine.js
 * Core reminder orchestration - manages reminder lifecycle and adaptive strategies.
 */
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import timeNormalizer from './TimeNormalizer.js';

const REMINDERS_PATH = path.join(process.cwd(), 'reminders.json');

class ReminderEngine {
    constructor() {
        this.reminders = this.loadReminders();
        this.activeTimers = new Map(); // For in-memory reminder scheduling
    }

    loadReminders() {
        if (fs.existsSync(REMINDERS_PATH)) {
            try {
                return JSON.parse(fs.readFileSync(REMINDERS_PATH, 'utf8'));
            } catch (e) {
                console.error('[ReminderEngine] Failed to load reminders:', e.message);
                return [];
            }
        }
        return [];
    }

    saveReminders() {
        try {
            fs.writeFileSync(REMINDERS_PATH, JSON.stringify(this.reminders, null, 2));
        } catch (e) {
            console.error('[ReminderEngine] Failed to save reminders:', e.message);
        }
    }

    /**
     * Creates reminders from a schedule
     */
    createRemindersFromSchedule(schedule, userProfile = {}) {
        console.log(`[ReminderEngine] Creating reminders for schedule ${schedule.id}...`);

        const newReminders = [];

        schedule.items.forEach(item => {
            item.times.forEach(time => {
                const reminderTime = new Date(time);

                // Only create reminders for future times
                if (!timeNormalizer.isPast(reminderTime)) {
                    const reminder = {
                        id: uuidv4(),
                        userId: schedule.userId,
                        scheduleId: schedule.id,
                        scheduleItemId: item.id,
                        type: item.type,
                        title: item.title,
                        description: item.description,
                        scheduledTime: reminderTime.toISOString(),
                        status: 'pending',
                        priority: item.priority || 'medium',
                        metadata: item.metadata || {},
                        adherenceHistory: [],
                        createdAt: new Date().toISOString(),
                        tone: this.determineInitialTone(userProfile)
                    };

                    newReminders.push(reminder);
                }
            });
        });

        this.reminders.push(...newReminders);
        this.saveReminders();

        console.log(`[ReminderEngine] Created ${newReminders.length} reminders`);
        return newReminders;
    }

    /**
     * Determines initial reminder tone based on user profile
     */
    determineInitialTone(userProfile) {
        if (!userProfile || !userProfile.preferences) return 'supportive';
        return userProfile.preferences.tone || 'supportive';
    }

    /**
     * Gets pending reminders for a user
     */
    getPendingReminders(userId) {
        return this.reminders.filter(r =>
            r.userId === userId &&
            r.status === 'pending' &&
            !timeNormalizer.isPast(new Date(r.scheduledTime))
        );
    }

    /**
     * Gets upcoming reminders within a time window
     */
    getUpcomingReminders(userId, hoursAhead = 24) {
        const now = new Date();
        const futureTime = new Date(now.getTime() + hoursAhead * 60 * 60 * 1000);

        return this.reminders.filter(r => {
            const scheduledTime = new Date(r.scheduledTime);
            return r.userId === userId &&
                r.status === 'pending' &&
                scheduledTime >= now &&
                scheduledTime <= futureTime;
        }).sort((a, b) => new Date(a.scheduledTime) - new Date(b.scheduledTime));
    }

    /**
     * Acknowledges a reminder (user completed the action)
     */
    acknowledgeReminder(reminderId, completedAt = new Date()) {
        const reminder = this.reminders.find(r => r.id === reminderId);
        if (!reminder) {
            throw new Error(`Reminder ${reminderId} not found`);
        }

        reminder.status = 'acknowledged';
        reminder.acknowledgedAt = completedAt.toISOString();

        // Record adherence
        reminder.adherenceHistory.push({
            action: 'acknowledged',
            timestamp: completedAt.toISOString(),
            onTime: !this.isLate(reminder, completedAt)
        });

        this.saveReminders();
        console.log(`[ReminderEngine] Reminder ${reminderId} acknowledged`);

        return reminder;
    }

    /**
     * Snoozes a reminder
     */
    snoozeReminder(reminderId, snoozeMinutes = 15) {
        const reminder = this.reminders.find(r => r.id === reminderId);
        if (!reminder) {
            throw new Error(`Reminder ${reminderId} not found`);
        }

        const newTime = new Date(new Date(reminder.scheduledTime).getTime() + snoozeMinutes * 60 * 1000);
        reminder.scheduledTime = newTime.toISOString();
        reminder.status = 'snoozed';
        reminder.snoozeCount = (reminder.snoozeCount || 0) + 1;

        reminder.adherenceHistory.push({
            action: 'snoozed',
            timestamp: new Date().toISOString(),
            newTime: newTime.toISOString()
        });

        this.saveReminders();
        console.log(`[ReminderEngine] Reminder ${reminderId} snoozed to ${timeNormalizer.formatTime(newTime)}`);

        return reminder;
    }

    /**
     * Skips a reminder with reason
     */
    skipReminder(reminderId, reason = '') {
        const reminder = this.reminders.find(r => r.id === reminderId);
        if (!reminder) {
            throw new Error(`Reminder ${reminderId} not found`);
        }

        reminder.status = 'skipped';
        reminder.skippedAt = new Date().toISOString();
        reminder.skipReason = reason;

        reminder.adherenceHistory.push({
            action: 'skipped',
            timestamp: new Date().toISOString(),
            reason
        });

        this.saveReminders();
        console.log(`[ReminderEngine] Reminder ${reminderId} skipped: ${reason}`);

        return reminder;
    }

    /**
     * Marks a reminder as missed (system-triggered when time passes)
     */
    markAsMissed(reminderId) {
        const reminder = this.reminders.find(r => r.id === reminderId);
        if (!reminder) return;

        if (reminder.status === 'pending' || reminder.status === 'sent') {
            reminder.status = 'missed';
            reminder.missedAt = new Date().toISOString();

            reminder.adherenceHistory.push({
                action: 'missed',
                timestamp: new Date().toISOString()
            });

            this.saveReminders();
            console.log(`[ReminderEngine] Reminder ${reminderId} marked as missed`);
        }

        return reminder;
    }

    /**
     * Adapts reminder strategy based on adherence patterns
     */
    adaptStrategy(userId, adherenceData) {
        const userReminders = this.reminders.filter(r => r.userId === userId && r.status === 'pending');

        // If user is missing many reminders, increase frequency or change tone
        if (adherenceData.missedCount > 3) {
            console.log(`[ReminderEngine] Adapting strategy for ${userId} due to ${adherenceData.missedCount} misses`);

            userReminders.forEach(reminder => {
                // Make tone more gentle and encouraging
                reminder.tone = 'gentle';

                // Add pre-reminder (15 min before)
                if (reminder.priority === 'critical' || reminder.priority === 'high') {
                    this.createPreReminder(reminder);
                }
            });

            this.saveReminders();
        }

        // If user consistently late, adjust timing
        if (adherenceData.consistentlyLate) {
            console.log(`[ReminderEngine] User ${userId} consistently late, adjusting reminder times`);

            userReminders.forEach(reminder => {
                const currentTime = new Date(reminder.scheduledTime);
                currentTime.setMinutes(currentTime.getMinutes() - 30); // Send 30 min earlier
                reminder.scheduledTime = currentTime.toISOString();
            });

            this.saveReminders();
        }
    }

    /**
     * Creates a pre-reminder (advance notice)
     */
    createPreReminder(originalReminder) {
        const preReminderTime = new Date(originalReminder.scheduledTime);
        preReminderTime.setMinutes(preReminderTime.getMinutes() - 15);

        if (timeNormalizer.isPast(preReminderTime)) return;

        const preReminder = {
            ...originalReminder,
            id: uuidv4(),
            title: `Upcoming: ${originalReminder.title}`,
            description: `In 15 minutes: ${originalReminder.description}`,
            scheduledTime: preReminderTime.toISOString(),
            priority: 'low',
            metadata: {
                ...originalReminder.metadata,
                isPreReminder: true,
                originalReminderId: originalReminder.id
            }
        };

        this.reminders.push(preReminder);
    }

    /**
     * Checks if a reminder was acknowledged late
     */
    isLate(reminder, acknowledgedAt) {
        const scheduledTime = new Date(reminder.scheduledTime);
        const gracePeriod = 30 * 60 * 1000; // 30 minutes
        return acknowledgedAt - scheduledTime > gracePeriod;
    }

    /**
     * Gets adherence statistics for a user
     */
    getAdherenceStats(userId, days = 7) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);

        const relevantReminders = this.reminders.filter(r =>
            r.userId === userId &&
            new Date(r.scheduledTime) >= cutoffDate
        );

        const total = relevantReminders.length;
        const acknowledged = relevantReminders.filter(r => r.status === 'acknowledged').length;
        const missed = relevantReminders.filter(r => r.status === 'missed').length;
        const snoozed = relevantReminders.filter(r => r.status === 'snoozed').length;

        return {
            total,
            acknowledged,
            missed,
            snoozed,
            adherenceRate: total > 0 ? (acknowledged / total * 100).toFixed(1) : 0
        };
    }
}

export default new ReminderEngine();
