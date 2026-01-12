/**
 * goalManager.js
 * Manages long-term goals and persistence.
 * Stores goals in a simple JSON file (simulating a database).
 */

import fs from 'fs/promises';
import path from 'path';

const GOALS_FILE = path.resolve('backend/agent/goals.json');

export const GoalManager = {
    async init() {
        try {
            await fs.access(GOALS_FILE);
        } catch {
            await fs.writeFile(GOALS_FILE, JSON.stringify([]));
        }
    },

    async addGoal(description) {
        const goals = await this.getGoals();
        const newGoal = {
            id: Date.now().toString(),
            description,
            status: 'pending',
            created: new Date().toISOString()
        };
        goals.push(newGoal);
        await this.saveGoals(goals);
        return newGoal.id;
    },

    async getGoals() {
        try {
            const data = await fs.readFile(GOALS_FILE, 'utf-8');
            return JSON.parse(data);
        } catch (error) {
            return [];
        }
    },

    async saveGoals(goals) {
        await fs.writeFile(GOALS_FILE, JSON.stringify(goals, null, 2));
    }
};
