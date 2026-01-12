/**
 * ExportManager.js
 * Handles data portability. Converts internal state to standard formats.
 */

class ExportManager {

    /**
     * Generates an iCalendar (ICS) string
     */
    generateICS(schedule) {
        if (!schedule || !schedule.items) return '';

        let ics = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//DischargeAI//HealthAgent//EN\n';

        schedule.items.forEach(item => {
            item.times.forEach(timeStr => {
                const date = new Date(timeStr);
                const start = date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
                // Assume 30 min duration for simplicity
                const end = new Date(date.getTime() + 30 * 60000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';

                ics += 'BEGIN:VEVENT\n';
                ics += `SUMMARY:${item.title}\n`;
                ics += `DESCRIPTION:${item.description}\n`;
                ics += `DTSTART:${start}\n`;
                ics += `DTEND:${end}\n`;
                ics += 'END:VEVENT\n';
            });
        });

        ics += 'END:VCALENDAR';
        return ics;
    }

    /**
     * Generates a portable JSON dump
     */
    generateJSON(data) {
        return JSON.stringify(data, null, 2);
    }

    /**
     * Generates a mock "PDF" summary (Text representation)
     */
    generatePDFText(data) {
        return `
========================================
       DISCHARGE SUMMARY REPORT
========================================
Generated: ${new Date().toLocaleString()}

PATIENT GOAL: ${data.analysis?.userGoal || 'N/A'}

--- PLAN ---
${data.result?.content || 'No content'}

--- NOTABLE RISKS ---
${data.safety?.auditTrail?.filter(t => t.trigger).map(t => `- ${t.rule}`).join('\n') || 'None'}

========================================
        End of Report
========================================
        `.trim();
    }
}

export default new ExportManager();
