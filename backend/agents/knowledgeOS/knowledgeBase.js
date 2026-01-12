/**
 * knowledgeBase.js
 * Central point of truth for lifelong accumulated knowledge.
 */

import fs from 'fs/promises';
import { DomainFilter } from '../domainFilter.js';

const KNOWLEDGE_FILE = 'knowledge_os.json';

let OS_STATE = {
    skills: [],
    heuristics: [],
    toolMetrics: {},
    gaps: [],
    sessions: 0
};

export const KnowledgeBase = {
    async init() {
        try {
            const data = await fs.readFile(KNOWLEDGE_FILE, 'utf8');
            OS_STATE = JSON.parse(data);
        } catch {
            // Keep defaults
        }
        OS_STATE.sessions++;
    },

    async save() {
        await fs.writeFile(KNOWLEDGE_FILE, JSON.stringify(OS_STATE, null, 2));
    },

    getState() {
        return OS_STATE;
    },

    async addSkill(skill) {
        const check = await DomainFilter.check(skill);
        if (check.inDomain) {
            if (!OS_STATE.skills.includes(skill)) OS_STATE.skills.push(skill);
        } else {
            console.warn(`🛡️ [KnowledgeBase] Skill rejected: Not medical.`);
        }
    },

    async addGap(gap) {
        // Gaps are internal (like tool failures), usually safe, but check anyway
        const check = await DomainFilter.check(gap);
        if (check.inDomain) {
            if (!OS_STATE.gaps.includes(gap)) OS_STATE.gaps.push(gap);
        }
    },

    updateHeuristics(heuristics) {
        OS_STATE.heuristics = heuristics;
    }
};
