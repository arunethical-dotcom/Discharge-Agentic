/**
 * AdherenceTracker.js
 * Tracks user actions and adherence to care plans.
 */
import fs from 'fs';
import path from 'path';

const ADHERENCE_PATH = path.join(process.cwd(), 'adherence.json');

class AdherenceTracker {
    constructor() {
        this.adherenceRecords = this.loadRecords();
    }

    loadRecords() {
        if (fs.existsSync(ADHERENCE_PATH)) {
            try {
                return JSON.parse(fs.readFileSync(ADHERENCE_PATH, 'utf8'));
            } catch (e) {
                console.error('[AdherenceTracker] Failed to load records:', e.message);
                return [];
            }
        }
        return [];
    }

    saveRecords() {
        try {
            fs.writeFileSync(ADHERENCE_PATH, JSON.stringify(this.adherenceRecords, null, 2));
        } catch (e) {
            console.error('[AdherenceTracker] Failed to save records:', e.message);
        }
    }

    /**
     * Records an adherence event
     */
    recordEvent(userId, event) {
        const record = {
            id: `adherence-${Date.now()}`,
            userId,
            timestamp: new Date().toISOString(),
            ...event
        };

        this.adherenceRecords.push(record);
        this.saveRecords();

        console.log(`[AdherenceTracker] Recorded ${event.action} for ${userId}`);
        return record;
    }

    /**
     * Records medication taken
     */
    recordMedicationTaken(userId, medicationName, scheduledTime, actualTime = new Date()) {
        return this.recordEvent(userId, {
            type: 'medication',
            action: 'taken',
            medicationName,
            scheduledTime: scheduledTime.toISOString(),
            actualTime: actualTime.toISOString(),
            onTime: this.isOnTime(scheduledTime, actualTime)
        });
    }

    /**
     * Records activity completed
     */
    recordActivityCompleted(userId, activityType, details = '') {
        return this.recordEvent(userId, {
            type: 'activity',
            action: 'completed',
            activityType,
            details
        });
    }

    /**
     * Records follow-up attended
     */
    recordFollowUpAttended(userId, appointmentType, notes = '') {
        return this.recordEvent(userId, {
            type: 'followUp',
            action: 'attended',
            appointmentType,
            notes
        });
    }

    /**
     * Records symptom check
     */
    recordSymptomCheck(userId, symptoms, severity = 'none') {
        return this.recordEvent(userId, {
            type: 'symptomCheck',
            action: 'reported',
            symptoms,
            severity
        });
    }

    /**
     * Gets adherence records for a user within a time period
     */
    getRecords(userId, startDate = null, endDate = null) {
        let records = this.adherenceRecords.filter(r => r.userId === userId);

        if (startDate) {
            records = records.filter(r => new Date(r.timestamp) >= new Date(startDate));
        }

        if (endDate) {
            records = records.filter(r => new Date(r.timestamp) <= new Date(endDate));
        }

        return records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    }

    /**
     * Calculates adherence rate for a specific type
     */
    calculateAdherenceRate(userId, type, days = 7) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const records = this.getRecords(userId, startDate);
        const typeRecords = records.filter(r => r.type === type);

        if (typeRecords.length === 0) {
            return { rate: 0, total: 0, completed: 0 };
        }

        const completed = typeRecords.filter(r =>
            r.action === 'taken' || r.action === 'completed' || r.action === 'attended'
        ).length;

        return {
            rate: ((completed / typeRecords.length) * 100).toFixed(1),
            total: typeRecords.length,
            completed
        };
    }

    /**
     * Detects adherence patterns
     */
    detectPatterns(userId, days = 14) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - days);

        const records = this.getRecords(userId, startDate);
        const medicationRecords = records.filter(r => r.type === 'medication');

        const patterns = {
            consistentlyLate: false,
            morningMisses: 0,
            eveningMisses: 0,
            weekendMisses: 0,
            streakDays: 0,
            missedInRow: 0
        };

        // Analyze timing
        const lateCount = medicationRecords.filter(r => r.onTime === false).length;
        patterns.consistentlyLate = lateCount > medicationRecords.length * 0.5;

        // Analyze time-of-day patterns
        medicationRecords.forEach(record => {
            const hour = new Date(record.actualTime).getHours();
            const dayOfWeek = new Date(record.actualTime).getDay();

            if (hour < 12 && record.action === 'missed') {
                patterns.morningMisses++;
            } else if (hour >= 18 && record.action === 'missed') {
                patterns.eveningMisses++;
            }

            if ((dayOfWeek === 0 || dayOfWeek === 6) && record.action === 'missed') {
                patterns.weekendMisses++;
            }
        });

        // Calculate streak
        patterns.streakDays = this.calculateStreak(userId);

        return patterns;
    }

    /**
     * Calculates current adherence streak
     */
    calculateStreak(userId) {
        const records = this.getRecords(userId);
        const medicationRecords = records.filter(r => r.type === 'medication');

        let streak = 0;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        for (let i = 0; i < 30; i++) {
            const checkDate = new Date(today);
            checkDate.setDate(checkDate.getDate() - i);

            const dayRecords = medicationRecords.filter(r => {
                const recordDate = new Date(r.timestamp);
                recordDate.setHours(0, 0, 0, 0);
                return recordDate.getTime() === checkDate.getTime();
            });

            const hasCompleted = dayRecords.some(r => r.action === 'taken');

            if (hasCompleted) {
                streak++;
            } else {
                break;
            }
        }

        return streak;
    }

    /**
     * Checks if action was completed on time
     */
    isOnTime(scheduledTime, actualTime, gracePeriodMinutes = 30) {
        const diff = Math.abs(actualTime - scheduledTime);
        return diff <= gracePeriodMinutes * 60 * 1000;
    }

    /**
     * Gets summary statistics
     */
    getSummary(userId, days = 7) {
        const medicationRate = this.calculateAdherenceRate(userId, 'medication', days);
        const activityRate = this.calculateAdherenceRate(userId, 'activity', days);
        const patterns = this.detectPatterns(userId, days);

        return {
            period: `Last ${days} days`,
            medication: medicationRate,
            activity: activityRate,
            patterns,
            overallAdherence: medicationRate.rate,
            streak: patterns.streakDays
        };
    }
}

export default new AdherenceTracker();
