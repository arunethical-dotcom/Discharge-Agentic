/**
 * Personalization Engine
 * The main orchestrator for the Human-Aware Personalization & Memory System.
 */
import memoryStore from './MemoryStore.js';
import accessibilityAdapter from './AccessibilityAdapter.js';
import languageAdapter from './LanguageAdapter.js';
import behaviorTracker from './BehaviorTracker.js';
import preferenceLearner from './PreferenceLearner.js';

class PersonalizationEngine {
    constructor() {
        this.activeSessions = new Map(); // sessionId -> userId
    }

    /**
     * Initializes a session with a user profile
     */
    async startSession(sessionId, userId) {
        this.activeSessions.set(sessionId, userId);
        const profile = memoryStore.getProfile(userId);
        console.log(`[PersonalizationEngine] Session ${sessionId} started for user ${userId}`);
        return profile;
    }

    /**
     * Tracks an interaction and potential learning
     */
    trackInteraction(sessionId, interaction) {
        behaviorTracker.trackInteraction(sessionId, interaction);
    }

    /**
     * Adapts agent output based on the user's profile
     */
    async personalizeOutput(sessionId, content, agentBrain) {
        const userId = this.activeSessions.get(sessionId);
        const profile = memoryStore.getProfile(userId);

        let personalized = content;

        // 1. Language Adaptation
        if (profile.preferences.language !== 'en') {
            personalized = await languageAdapter.adapt(personalized, profile.preferences.language, agentBrain);
        }

        // 2. Accessibility Adaptation
        personalized = accessibilityAdapter.adapt(personalized, {
            ...profile.preferences,
            ...profile.accessibility
        });

        // 3. Tone and Complexity Adjustment
        // (This would typically happen during generation, 
        // but here we can add post-processing markers if needed)

        return personalized;
    }

    /**
     * Ends session and triggers learning
     */
    endSession(sessionId) {
        const userId = this.activeSessions.get(sessionId);
        if (userId) {
            preferenceLearner.learn(userId, sessionId);
            this.activeSessions.delete(sessionId);
        }
    }

    /**
     * Gets personalization context for the AI prompt
     */
    getPersonalizationContext(userId) {
        const profile = memoryStore.getProfile(userId);
        return `
USER PREFERENCES:
- Language: ${profile.preferences.language}
- Reading Level: ${profile.preferences.readingLevel}
- Tone: ${profile.preferences.tone}
- Format: ${profile.preferences.format}

ACCESSIBILITY NEEDS:
- Screen Reader: ${profile.accessibility.screenReaderOptimized ? 'YES' : 'NO'}
- Large Font: ${profile.accessibility.largeFont ? 'YES' : 'NO'}

BEHAVIORAL PATTERNS:
- Missed Med History: ${profile.patterns.missedMedHistory}
- Primary Struggles: ${profile.patterns.confusionPoints.join(', ') || 'None identified'}
        `.trim();
    }
}

export default new PersonalizationEngine();
