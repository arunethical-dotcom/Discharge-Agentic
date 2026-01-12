/**
 * GoalTracker.js
 * Tracks the completion status of the current user goal.
 */
class GoalTracker {
    constructor() {
        this.sessions = new Map();
    }

    initGoal(sessionId, goal, steps) {
        this.sessions.set(sessionId, {
            goal,
            steps: steps.map(s => ({ ...s, status: 'pending' })),
            startTime: Date.now(),
            completed: false
        });
    }

    updateStep(sessionId, stepNumber, status, metadata = {}) {
        const session = this.sessions.get(sessionId);
        if (!session) return;

        const step = session.steps.find(s => s.step === stepNumber);
        if (step) {
            step.status = status;
            step.metadata = metadata;
        }

        // Check if all steps are completed
        const allDone = session.steps.every(s => s.status === 'completed' || s.status === 'failed');
        if (allDone) {
            session.completed = true;
            session.endTime = Date.now();
        }
    }

    getStatus(sessionId) {
        return this.sessions.get(sessionId);
    }

    getCompletionRate(sessionId) {
        const session = this.sessions.get(sessionId);
        if (!session) return 0;
        const completedCount = session.steps.filter(s => s.status === 'completed').length;
        return completedCount / session.steps.length;
    }
}

export default new GoalTracker();
