/**
 * TimeNormalizer.js
 * Converts relative times to absolute timestamps and handles time-based calculations.
 */

class TimeNormalizer {
    constructor() {
        // Common relative time anchors
        this.timeAnchors = {
            'morning': { hour: 8, minute: 0 },
            'breakfast': { hour: 8, minute: 0 },
            'lunch': { hour: 12, minute: 0 },
            'afternoon': { hour: 14, minute: 0 },
            'dinner': { hour: 18, minute: 0 },
            'evening': { hour: 19, minute: 0 },
            'bedtime': { hour: 22, minute: 0 },
            'night': { hour: 22, minute: 0 }
        };
    }

    /**
     * Normalizes a relative time string to an absolute Date object
     * @param {string} relativeTime - e.g., "after breakfast", "before bed", "8:00 AM"
     * @param {Date} baseDate - Base date for calculation (defaults to today)
     * @param {Object} userPreferences - User's meal/sleep times if available
     * @returns {Date}
     */
    normalize(relativeTime, baseDate = new Date(), userPreferences = {}) {
        if (!relativeTime) return baseDate;

        const normalized = relativeTime.toLowerCase().trim();

        // Handle explicit times (e.g., "8:00 AM", "14:30")
        const explicitTime = this.parseExplicitTime(normalized);
        if (explicitTime) {
            return this.setTimeOnDate(baseDate, explicitTime.hour, explicitTime.minute);
        }

        // Handle relative times with modifiers (e.g., "after breakfast", "before bed")
        const relativeMatch = normalized.match(/(before|after|at)\s+(\w+)/);
        if (relativeMatch) {
            const [, modifier, anchor] = relativeMatch;
            const anchorTime = userPreferences[anchor] || this.timeAnchors[anchor];

            if (anchorTime) {
                let targetDate = this.setTimeOnDate(baseDate, anchorTime.hour, anchorTime.minute);

                // Apply modifier offset
                if (modifier === 'after') {
                    targetDate = new Date(targetDate.getTime() + 30 * 60 * 1000); // 30 min after
                } else if (modifier === 'before') {
                    targetDate = new Date(targetDate.getTime() - 30 * 60 * 1000); // 30 min before
                }

                return targetDate;
            }
        }

        // Handle direct anchor references (e.g., "morning", "evening")
        const anchorTime = userPreferences[normalized] || this.timeAnchors[normalized];
        if (anchorTime) {
            return this.setTimeOnDate(baseDate, anchorTime.hour, anchorTime.minute);
        }

        // Fallback to base date
        return baseDate;
    }

    /**
     * Parses explicit time strings like "8:00 AM", "14:30", "9 PM"
     */
    parseExplicitTime(timeStr) {
        // Format: "HH:MM AM/PM" or "HH:MM" (24-hour)
        const time12Match = timeStr.match(/(\d{1,2}):?(\d{2})?\s*(am|pm)/i);
        if (time12Match) {
            let [, hour, minute = '0', period] = time12Match;
            hour = parseInt(hour);
            minute = parseInt(minute);

            if (period.toLowerCase() === 'pm' && hour !== 12) hour += 12;
            if (period.toLowerCase() === 'am' && hour === 12) hour = 0;

            return { hour, minute };
        }

        // Format: "HH:MM" (24-hour)
        const time24Match = timeStr.match(/(\d{1,2}):(\d{2})/);
        if (time24Match) {
            const [, hour, minute] = time24Match;
            return { hour: parseInt(hour), minute: parseInt(minute) };
        }

        return null;
    }

    /**
     * Sets time on a date object
     */
    setTimeOnDate(date, hour, minute) {
        const newDate = new Date(date);
        newDate.setHours(hour, minute, 0, 0);
        return newDate;
    }

    /**
     * Generates recurring schedule dates
     * @param {Date} startDate
     * @param {string} recurrence - 'daily', 'weekly', or custom object
     * @param {number} count - Number of occurrences to generate
     */
    generateRecurringDates(startDate, recurrence, count = 30) {
        const dates = [];
        let currentDate = new Date(startDate);

        for (let i = 0; i < count; i++) {
            dates.push(new Date(currentDate));

            if (recurrence === 'daily') {
                currentDate.setDate(currentDate.getDate() + 1);
            } else if (recurrence === 'weekly') {
                currentDate.setDate(currentDate.getDate() + 7);
            } else if (typeof recurrence === 'object' && recurrence.intervalDays) {
                currentDate.setDate(currentDate.getDate() + recurrence.intervalDays);
            }
        }

        return dates;
    }

    /**
     * Checks if a time is in the past
     */
    isPast(date) {
        return date < new Date();
    }

    /**
     * Gets time until a future date
     */
    getTimeUntil(futureDate) {
        const now = new Date();
        const diff = futureDate - now;

        if (diff < 0) return { isPast: true };

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

        return { hours, minutes, isPast: false };
    }

    /**
     * Formats a date for display
     */
    formatTime(date) {
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    }

    formatDate(date) {
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    }
}

export default new TimeNormalizer();
