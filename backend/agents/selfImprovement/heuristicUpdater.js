/**
 * heuristicUpdater.js
 * Manages persistent rules that affect agent planning.
 */

import fs from 'fs/promises';

const HEURISTICS_FILE = 'heuristics.json';
let cachedHeuristics = [];

export const HeuristicUpdater = {
    async load() {
        try {
            const data = await fs.readFile(HEURISTICS_FILE, 'utf8');
            cachedHeuristics = JSON.parse(data);
        } catch {
            cachedHeuristics = []; // Start fresh if missing
        }
    },

    async learn(issues) {
        if (!issues || issues.length === 0) return;

        await this.load();
        let updated = false;

        if (issues.includes("unsafe_plan")) {
            const rule = "ALWAYS verify file paths before deletion.";
            if (!cachedHeuristics.includes(rule)) {
                cachedHeuristics.push(rule);
                updated = true;
            }
        }

        if (issues.includes("tool_failure")) {
            const rule = "If a tool fails, try an alternative immediately.";
            if (!cachedHeuristics.includes(rule)) {
                cachedHeuristics.push(rule);
                updated = true;
            }
        }

        if (updated) {
            await fs.writeFile(HEURISTICS_FILE, JSON.stringify(cachedHeuristics, null, 2));
            console.log(`🧠 [HeuristicUpdater] Learned new rules: ${cachedHeuristics.length} total.`);
        }
    },

    getHeuristics() {
        return cachedHeuristics;
    }
};
