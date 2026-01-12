/**
 * SchedulePlanner.js
 * Converts discharge instructions into actionable, time-based schedules.
 */
import timeNormalizer from './TimeNormalizer.js';
import { v4 as uuidv4 } from 'uuid';

class SchedulePlanner {
    /**
     * Generates a schedule from a care plan
     * @param {Object} carePlan - The care plan from AgentBrain
     * @param {Object} userProfile - User preferences for timing
     * @returns {Object} Schedule with timeline and items
     */
    generateSchedule(carePlan, userProfile = {}) {
        console.log('[SchedulePlanner] Generating schedule from care plan...');

        const schedule = {
            id: uuidv4(),
            userId: carePlan.userId || 'default',
            planId: carePlan.id || uuidv4(),
            startDate: new Date().toISOString(),
            endDate: this.calculateEndDate(carePlan),
            items: [],
            metadata: {
                createdAt: new Date().toISOString(),
                source: 'discharge-plan'
            }
        };

        // Extract medications
        if (carePlan.medications) {
            schedule.items.push(...this.extractMedicationSchedule(carePlan.medications, userProfile));
        }

        // Extract activities and restrictions
        if (carePlan.carePlan) {
            schedule.items.push(...this.extractActivitySchedule(carePlan.carePlan, userProfile));
        }

        // Extract follow-up appointments
        if (carePlan.followUpReminders) {
            schedule.items.push(...this.extractFollowUpSchedule(carePlan.followUpReminders, userProfile));
        }

        console.log(`[SchedulePlanner] Generated ${schedule.items.length} schedule items`);
        return schedule;
    }

    /**
     * Extracts medication schedule items
     */
    extractMedicationSchedule(medications, userProfile) {
        const items = [];

        medications.forEach(med => {
            const frequency = this.parseFrequency(med.frequency);
            const times = this.generateMedicationTimes(frequency, userProfile);

            times.forEach(time => {
                items.push({
                    id: uuidv4(),
                    type: 'medication',
                    title: `Take ${med.name}`,
                    description: `${med.dosage}${med.importantNotes ? ` - ${med.importantNotes}` : ''}`,
                    recurrence: frequency.recurrence,
                    times: timeNormalizer.generateRecurringDates(time, frequency.recurrence, this.getDurationDays(med.duration)),
                    priority: this.determineMedicationPriority(med),
                    metadata: {
                        medicationName: med.name,
                        dosage: med.dosage,
                        duration: med.duration
                    }
                });
            });
        });

        return items;
    }

    /**
     * Parses medication frequency into structured format
     */
    parseFrequency(frequencyStr) {
        const lower = frequencyStr.toLowerCase();

        if (lower.includes('once') || lower.includes('1 time')) {
            return { recurrence: 'daily', timesPerDay: 1 };
        } else if (lower.includes('twice') || lower.includes('2 time')) {
            return { recurrence: 'daily', timesPerDay: 2 };
        } else if (lower.includes('three') || lower.includes('3 time')) {
            return { recurrence: 'daily', timesPerDay: 3 };
        } else if (lower.includes('four') || lower.includes('4 time')) {
            return { recurrence: 'daily', timesPerDay: 4 };
        } else if (lower.includes('every') && lower.includes('hour')) {
            const match = lower.match(/every (\d+) hour/);
            const hours = match ? parseInt(match[1]) : 6;
            return { recurrence: { intervalHours: hours }, timesPerDay: Math.floor(24 / hours) };
        }

        // Default: once daily
        return { recurrence: 'daily', timesPerDay: 1 };
    }

    /**
     * Generates specific times for medication based on frequency
     */
    generateMedicationTimes(frequency, userProfile) {
        const times = [];
        const baseDate = new Date();

        if (frequency.timesPerDay === 1) {
            times.push(timeNormalizer.normalize('morning', baseDate, userProfile));
        } else if (frequency.timesPerDay === 2) {
            times.push(timeNormalizer.normalize('morning', baseDate, userProfile));
            times.push(timeNormalizer.normalize('evening', baseDate, userProfile));
        } else if (frequency.timesPerDay === 3) {
            times.push(timeNormalizer.normalize('breakfast', baseDate, userProfile));
            times.push(timeNormalizer.normalize('lunch', baseDate, userProfile));
            times.push(timeNormalizer.normalize('dinner', baseDate, userProfile));
        } else if (frequency.timesPerDay === 4) {
            times.push(timeNormalizer.normalize('breakfast', baseDate, userProfile));
            times.push(timeNormalizer.normalize('lunch', baseDate, userProfile));
            times.push(timeNormalizer.normalize('dinner', baseDate, userProfile));
            times.push(timeNormalizer.normalize('bedtime', baseDate, userProfile));
        }

        return times;
    }

    /**
     * Extracts activity and restriction schedule
     */
    extractActivitySchedule(carePlan, userProfile) {
        const items = [];

        carePlan.forEach(dayPlan => {
            if (dayPlan.instructions) {
                const baseDate = new Date();
                baseDate.setDate(baseDate.getDate() + (dayPlan.day - 1));

                items.push({
                    id: uuidv4(),
                    type: 'activity',
                    title: `Day ${dayPlan.day} Care Instructions`,
                    description: dayPlan.instructions,
                    recurrence: 'once',
                    times: [baseDate],
                    priority: 'medium',
                    metadata: {
                        day: dayPlan.day
                    }
                });
            }
        });

        return items;
    }

    /**
     * Extracts follow-up appointment schedule
     */
    extractFollowUpSchedule(followUps, userProfile) {
        const items = [];

        followUps.forEach(followUp => {
            const appointmentDate = this.parseFollowUpDate(followUp.date);

            items.push({
                id: uuidv4(),
                type: 'followUp',
                title: followUp.action,
                description: `Scheduled for ${followUp.date}`,
                recurrence: 'once',
                times: [appointmentDate],
                priority: 'high',
                metadata: {
                    originalDate: followUp.date,
                    action: followUp.action
                }
            });
        });

        return items;
    }

    /**
     * Parses follow-up date strings like "After 7 days", "Within 2 weeks"
     */
    parseFollowUpDate(dateStr) {
        const lower = dateStr.toLowerCase();
        const now = new Date();

        const daysMatch = lower.match(/(\d+)\s*days?/);
        if (daysMatch) {
            const days = parseInt(daysMatch[1]);
            now.setDate(now.getDate() + days);
            return now;
        }

        const weeksMatch = lower.match(/(\d+)\s*weeks?/);
        if (weeksMatch) {
            const weeks = parseInt(weeksMatch[1]);
            now.setDate(now.getDate() + weeks * 7);
            return now;
        }

        // Default to 7 days
        now.setDate(now.getDate() + 7);
        return now;
    }

    /**
     * Determines medication priority based on type and importance
     */
    determineMedicationPriority(medication) {
        const critical = ['antibiotic', 'blood thinner', 'heart', 'insulin'];
        const name = medication.name.toLowerCase();

        if (critical.some(term => name.includes(term))) {
            return 'critical';
        }

        return medication.importantNotes ? 'high' : 'medium';
    }

    /**
     * Calculates schedule end date based on care plan duration
     */
    calculateEndDate(carePlan) {
        let maxDays = 7; // Default 1 week

        if (carePlan.medications) {
            carePlan.medications.forEach(med => {
                const days = this.getDurationDays(med.duration);
                if (days > maxDays) maxDays = days;
            });
        }

        const endDate = new Date();
        endDate.setDate(endDate.getDate() + maxDays);
        return endDate.toISOString();
    }

    /**
     * Converts duration string to days
     */
    getDurationDays(durationStr) {
        if (!durationStr) return 7;

        const lower = durationStr.toLowerCase();
        const daysMatch = lower.match(/(\d+)\s*days?/);
        if (daysMatch) return parseInt(daysMatch[1]);

        const weeksMatch = lower.match(/(\d+)\s*weeks?/);
        if (weeksMatch) return parseInt(weeksMatch[1]) * 7;

        return 7;
    }
}

export default new SchedulePlanner();
