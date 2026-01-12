/**
 * Behavior Tracker
 * Monitors session interactions to identify behavioral patterns.
 */

class BehaviorTracker {
    constructor() {
        this.sessionData = new Map(); // sessionId -> { questionCount, topics, missedMedsMentioned }
    }

    /**
     * Tracks a user interaction
     */
    trackInteraction(sessionId, interaction) {
        const data = this.getOrCreateSessionData(sessionId);

        // Count questions
        if (interaction.type === 'user_query') {
            data.questionCount++;
            this.analyzeContent(data, interaction.content);
        }

        // Detect confusion or missed medications
        if (interaction.content.toLowerCase().includes('forget') || interaction.content.toLowerCase().includes('missed')) {
            data.missedMedsMentioned++;
        }

        return data;
    }

    getOrCreateSessionData(sessionId) {
        if (!this.sessionData.has(sessionId)) {
            this.sessionData.set(sessionId, {
                questionCount: 0,
                topics: new Set(),
                missedMedsMentioned: 0,
                lastInteraction: new Date()
            });
        }
        return this.sessionData.get(sessionId);
    }

    analyzeContent(data, content) {
        // Simple keyword-based topic extraction
        const topics = ['medication', 'diet', 'exercise', 'follow-up', 'pain', 'wound'];
        topics.forEach(t => {
            if (content.toLowerCase().includes(t)) {
                data.topics.add(t);
            }
        });
    }

    /**
     * Generates a summary of session behavior for the PreferenceLearner
     */
    getSessionSummary(sessionId) {
        const data = this.sessionData.get(sessionId);
        if (!data) return null;

        return {
            complexityPreference: data.questionCount > 5 ? 'simple' : 'standard',
            strugglingWithMeds: data.missedMedsMentioned > 0,
            primaryTopics: Array.from(data.topics)
        };
    }
}

export default new BehaviorTracker();
