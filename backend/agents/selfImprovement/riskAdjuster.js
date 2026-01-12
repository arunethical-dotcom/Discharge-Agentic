/**
 * riskAdjuster.js
 * Adjusts safety thresholds based on system stability.
 */

import fs from 'fs/promises';

const RISK_FILE = 'riskConfig.json';
let riskConfig = { debateSensitivity: 0.5, strictMode: false };

export const RiskAdjuster = {
    async load() {
        try {
            const data = await fs.readFile(RISK_FILE, 'utf8');
            riskConfig = JSON.parse(data);
        } catch {
            // Defaults
        }
    },

    async update(incidentCount) {
        await this.load();

        if (incidentCount > 0) {
            // Become stricter
            riskConfig.strictMode = true;
            riskConfig.debateSensitivity = 0.8; // Trigger debate more easily
            console.log(`🛡️ [RiskAdjuster] Tightening security.`);
        } else {
            // Relax slightly over time (simple decay)
            riskConfig.debateSensitivity = Math.max(0.3, riskConfig.debateSensitivity - 0.05);
            console.log(`🛡️ [RiskAdjuster] Relaxing constraints.`);
        }

        await fs.writeFile(RISK_FILE, JSON.stringify(riskConfig, null, 2));
    },

    getConfig() {
        return riskConfig;
    }
};
