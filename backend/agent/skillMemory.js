/**
 * skillMemory.js
 * Stores and retrieves reusable cognitive patterns (Skills).
 * Uses the main Memory service but with specific metadata tags.
 */

import { Memory } from './memory.js';

export const SkillMemory = {
    /**
     * Retrieve relevant skills for a task context.
     * @param {string} taskDescription 
     */
    async retrieve(taskDescription) {
        console.log(`🧠 [Skill] Recalling skills for: "${taskDescription}"`);
        // Search specifically for "skill" type memories
        // Note: Our simple FAISS service searches everything, but we can filter in post-processing
        // or just rely on semantic similarity if we phrase the query right.
        const query = `How to handle: ${taskDescription}`;
        const results = await Memory.search(query, 2); // Get top 2 skills

        return results.map(r => r.metadata.text).join('\n---\n');
    },

    /**
     * Save a new skill.
     * @param {string} skillName 
     * @param {string} procedure 
     */
    async learn(skillName, procedure) {
        console.log(`🧠 [Skill] Learning new skill: "${skillName}"`);
        const text = `[SKILL] ${skillName}\nPROCEDURE: ${procedure}`;
        return await Memory.add(text, { type: 'skill', name: skillName });
    }
};
