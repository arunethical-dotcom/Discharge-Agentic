/**
 * ScheduleFormatter.js
 * Transforms schedule data into user-friendly formats:
 * - Timeline
 * - Checklist
 * - Calendar-ready text
 * - Screen-reader optimized text
 */
import timeNormalizer from './TimeNormalizer.js';

class ScheduleFormatter {

    /**
     * Formats schedule as a chronological timeline
     */
    toTimeline(schedule) {
        const sortedItems = this._sortItems(schedule.items);
        const timeline = [];

        let currentDay = '';

        sortedItems.forEach(item => {
            item.times.forEach(time => {
                const date = new Date(time);
                const dayStr = timeNormalizer.formatDate(date);
                const timeStr = timeNormalizer.formatTime(date);

                if (dayStr !== currentDay) {
                    currentDay = dayStr;
                    timeline.push({ type: 'header', content: currentDay });
                }

                timeline.push({
                    type: 'event',
                    time: timeStr,
                    title: item.title,
                    description: item.description,
                    priority: item.priority || 'medium'
                });
            });
        });

        return timeline;
    }

    /**
     * Formats schedule as a simple checklist
     */
    toChecklist(schedule) {
        const checklist = [];
        const sortedItems = this._sortItems(schedule.items);

        sortedItems.forEach(item => {
            // Check if it's a recurring item or single
            const frequency = item.recurrence === 'once' ? 'Once' : item.recurrence;

            checklist.push({
                id: item.id,
                task: item.title,
                details: item.description,
                frequency: typeof frequency === 'string' ? frequency : 'Recurring',
                isDone: false // UI state
            });
        });

        return checklist;
    }

    /**
     * Formats schedule for screen readers (Accessibility)
     */
    toScreenReader(schedule) {
        let text = `Your recovery schedule starting ${timeNormalizer.formatDate(new Date(schedule.startDate))}. `;
        text += `You have ${schedule.items.length} items to track. \n\n`;

        const sortedItems = this._sortItems(schedule.items);

        sortedItems.forEach((item, index) => {
            // Describe the item
            text += `Item ${index + 1}: ${item.title}. `;
            text += `Details: ${item.description}. `;

            // Describe timing
            if (item.recurrence === 'once') {
                text += `This is a one-time event on ${timeNormalizer.formatDate(new Date(item.times[0]))} at ${timeNormalizer.formatTime(new Date(item.times[0]))}. `;
            } else {
                text += `This repeats ${typeof item.recurrence === 'string' ? item.recurrence : 'regularly'}. `;
                text += `Times: ${item.times.map(t => timeNormalizer.formatTime(new Date(t))).slice(0, 3).join(', ')}... `;
            }

            if (item.priority === 'critical') {
                text += "Important: This is critical for your recovery. ";
            }

            text += "\n";
        });

        return text;
    }

    /**
     * Formats schedule as a text summary suitable for Calendar descriptions
     */
    toCalendarFormat(schedule) {
        let text = `Recovery Schedule\n\n`;

        const sortedItems = this._sortItems(schedule.items);

        sortedItems.forEach(item => {
            text += `[${item.priority ? item.priority.toUpperCase() : 'NORMAL'}] ${item.title}\n`;
            text += `   ${item.description}\n`;

            // Show first few times for brevity
            const times = item.times.map(t => timeNormalizer.formatTime(new Date(t)));
            const displayTimes = times.length > 3 ? `${times.slice(0, 3).join(', ')} ...` : times.join(', ');

            text += `   When: ${displayTimes}\n\n`;
        });

        return text;
    }

    /**
     * Helper to sort all individual occurrences
     * Note: This flattens the schedule if we wanted a truly chronological list of ALL instances.
     * But for summary views, we often want to list items by their *first* occurrence or just grouped.
     * For toTimeline, we handled the flattening inside the method.
     * For others, we just sort the items definitions by their first start time.
     */
    _sortItems(items) {
        return [...items].sort((a, b) => {
            const timeA = new Date(a.times[0] || 0);
            const timeB = new Date(b.times[0] || 0);
            return timeA - timeB;
        });
    }
}

export default new ScheduleFormatter();
