/**
 * CalendarAdapter.js
 * Adapter to generate and "send" calendar invites.
 */
import NotificationAdapter from './NotificationAdapter.js';
import exportManager from '../ExportManager.js';

class CalendarAdapter extends NotificationAdapter {
    constructor() {
        super('Calendar');
    }

    async send(recipient, content, metadata = {}) {
        // Here, 'content' is expected to be the Schedule object
        this.log(`Generating invite for ${recipient}...`);

        const ics = exportManager.generateICS(content);

        this.log(`✅ GENERATED ICS file (${ics.length} bytes)`);

        return { success: true, file: ics };
    }
}

export default new CalendarAdapter();
