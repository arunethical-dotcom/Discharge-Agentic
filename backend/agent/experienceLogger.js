/**
 * experienceLogger.js
 * Logs execution traces to a JSONL file.
 * Used for offline learning or 'skill mining'.
 */

import fs from 'fs';
import path from 'path';

const LOG_FILE = path.resolve('backend/agent/experience.jsonl');

export const ExperienceLogger = {
    async log(goal, steps, outcome, success) {
        const entry = {
            timestamp: new Date().toISOString(),
            goal,
            steps_count: steps.length,
            steps: steps, // Full history
            outcome,
            success
        };

        try {
            await fs.promises.appendFile(LOG_FILE, JSON.stringify(entry) + '\n');
        } catch (error) {
            console.error("❌ [ExperienceLogger] Failed to log:", error.message);
        }
    }
};
