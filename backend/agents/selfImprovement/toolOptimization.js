/**
 * toolOptimization.js
 * Tracks tool reliability and adjusts preferences.
 */

import fs from 'fs/promises';

const PREFS_FILE = 'toolPrefs.json';
let toolPrefs = {}; // { toolName: reliabilityScore (0.1 - 2.0) }

export const ToolOptimization = {
    async load() {
        try {
            const data = await fs.readFile(PREFS_FILE, 'utf8');
            toolPrefs = JSON.parse(data);
        } catch {
            toolPrefs = {};
        }
    },

    async adjust(toolName, success) {
        await this.load();

        if (!toolPrefs[toolName]) toolPrefs[toolName] = 1.0;

        if (success) {
            toolPrefs[toolName] = Math.min(2.0, toolPrefs[toolName] * 1.1); // Boost
        } else {
            toolPrefs[toolName] = Math.max(0.1, toolPrefs[toolName] * 0.8); // Penalty
        }

        await fs.writeFile(PREFS_FILE, JSON.stringify(toolPrefs, null, 2));
        console.log(`📉 [ToolOption] Adjusted ${toolName} score to ${toolPrefs[toolName].toFixed(2)}`);
    },

    getPreference(toolName) {
        return toolPrefs[toolName] || 1.0;
    }
};
