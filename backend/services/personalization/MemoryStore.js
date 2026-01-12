/**
 * Memory Store
 * Manages persistent user profiles and preferences.
 */
import fs from 'fs';
import path from 'path';
import memoryPolicyEnforcer from './MemoryPolicyEnforcer.js';

const PROFILES_PATH = path.join(process.cwd(), 'userProfiles.json');

class MemoryStore {
    constructor() {
        this.profiles = this.loadProfiles();
    }

    loadProfiles() {
        if (fs.existsSync(PROFILES_PATH)) {
            try {
                return JSON.parse(fs.readFileSync(PROFILES_PATH, 'utf8'));
            } catch (e) {
                console.error('[MemoryStore] Failed to load profiles:', e.message);
                return {};
            }
        }
        return {};
    }

    saveProfiles() {
        try {
            fs.writeFileSync(PROFILES_PATH, JSON.stringify(this.profiles, null, 2));
        } catch (e) {
            console.error('[MemoryStore] Failed to save profiles:', e.message);
        }
    }

    /**
     * Gets a user profile by userId
     */
    getProfile(userId) {
        if (!userId) return this.getDefaultProfile();

        if (!this.profiles[userId]) {
            this.profiles[userId] = this.getDefaultProfile();
        }
        return this.profiles[userId];
    }

    /**
     * Updates a user profile with new preferences or learned patterns
     */
    updateProfile(userId, updates) {
        if (!userId) return;

        // Enforce safety policy
        try {
            memoryPolicyEnforcer.validateForStorage(updates);
        } catch (err) {
            console.warn(`[MemoryStore] Policy enforcement blocked update: ${err.message}`);
            return;
        }

        const profile = this.getProfile(userId);

        // Deep merge updates (limited to 2 levels for simplicity here)
        for (const key in updates) {
            if (typeof updates[key] === 'object' && updates[key] !== null && profile[key]) {
                Object.assign(profile[key], updates[key]);
            } else {
                profile[key] = updates[key];
            }
        }

        profile.lastUpdated = new Date().toISOString();
        this.saveProfiles();
    }

    getDefaultProfile() {
        return {
            preferences: {
                language: 'en',
                readingLevel: 'intermediate', // simple, intermediate, professional
                tone: 'supportive', // supportive, direct, clinical
                format: 'narrative' // narrative, bulletPoints, visual
            },
            accessibility: {
                screenReaderOptimized: false,
                largeFont: false,
                audioPreference: false
            },
            patterns: {
                missedMedHistory: 0,
                confusionPoints: [],
                lastSessionGoal: null
            },
            metadata: {
                created: new Date().toISOString(),
                lastUpdated: new Date().toISOString()
            }
        };
    }

    /**
     * Resets a user's memory
     */
    resetMemory(userId) {
        if (this.profiles[userId]) {
            delete this.profiles[userId];
            this.saveProfiles();
        }
    }
}

export default new MemoryStore();
