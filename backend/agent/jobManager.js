/**
 * jobManager.js
 * Manages long-running jobs, persistence, and resumption.
 */

import fs from 'fs/promises';
import path from 'path';

const JOBS_FILE = path.resolve('backend/agent/jobs.json');

export const JobManager = {
    async init() {
        try {
            await fs.access(JOBS_FILE);
        } catch {
            await fs.writeFile(JOBS_FILE, JSON.stringify({}));
        }
    },

    async createJob(goal, subtasks) {
        await this.init();
        const jobId = `job_${Date.now()}`;
        const job = {
            id: jobId,
            goal,
            subtasks: subtasks.map(t => ({ description: t, status: 'pending' })),
            status: 'active',
            created: new Date().toISOString(),
            currentTaskIndex: 0
        };
        await this.saveJob(job);
        return job;
    },

    async saveJob(job) {
        const allJobs = await this.getAllJobs();
        allJobs[job.id] = job;
        await fs.writeFile(JOBS_FILE, JSON.stringify(allJobs, null, 2));
    },

    async getAllJobs() {
        try {
            const data = await fs.readFile(JOBS_FILE, 'utf-8');
            return JSON.parse(data);
        } catch {
            return {};
        }
    },

    async getActiveJob() {
        const jobs = await this.getAllJobs();
        return Object.values(jobs).find(j => j.status === 'active') || null;
    }
};
