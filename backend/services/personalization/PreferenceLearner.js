/**
 * Preference Learner
 * Interprets behavioral patterns and updates user profiles in the MemoryStore.
 */
import memoryStore from './MemoryStore.js';
import behaviorTracker from './BehaviorTracker.js';

class PreferenceLearner {
    /**
     * Learns from a completed session or a specific event
     */
    learn(userId, sessionId) {
        const summary = behaviorTracker.getSessionSummary(sessionId);
        if (!summary) return;

        const updates = {
            preferences: {},
            patterns: {}
        };

        // If user asks many questions, they likely prefer simpler explanations
        if (summary.complexityPreference === 'simple') {
            updates.preferences.readingLevel = 'simple';
            updates.preferences.tone = 'supportive';
        }

        // If they struggle with meds, note it for future reminder strategies
        if (summary.strugglingWithMeds) {
            const currentProfile = memoryStore.getProfile(userId);
            updates.patterns.missedMedHistory = (currentProfile.patterns.missedMedHistory || 0) + 1;
        }

        // Update profile if we found meaningful changes
        if (Object.keys(updates.preferences).length > 0 || Object.keys(updates.patterns).length > 0) {
            console.log(`[PreferenceLearner] Updating profile for ${userId} based on behavior`);
            memoryStore.updateProfile(userId, updates);
        }
    }

    /**
     * Directly updates a preference based on explicit user feedback
     */
    explicitPreferenceUpdate(userId, preference, value) {
        const updates = { preferences: {} };
        updates.preferences[preference] = value;
        memoryStore.updateProfile(userId, updates);
    }
}

export default new PreferenceLearner();
