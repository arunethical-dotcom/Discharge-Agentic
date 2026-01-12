/**
 * state.js
 * Manages the short-term memory and session state of the agent.
 */

export class AgentState {
    constructor(goal) {
        this.goal = goal;
        this.observations = []; // History of actions and results: { step, result }
        this.planHistory = []; // History of plans generated
        this.shortTermMemory = []; // Context window items
        this.iterations = 0;
    }

    addObservation(step, output) {
        this.observations.push({
            action: step.action,
            input: step.input,
            output: output,
            timestamp: new Date().toISOString()
        });
    }

    updatePlan(plan) {
        this.planHistory.push({
            plan: plan,
            timestamp: new Date().toISOString()
        });
    }

    getHistory() {
        return this.observations.map(obs =>
            `Action: ${obs.action}\nInput: ${obs.input}\nOutput: ${obs.output}`
        ).join('\n---\n');
    }
}
