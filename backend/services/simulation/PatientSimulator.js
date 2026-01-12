/**
 * PatientSimulator.js
 * Generates synthetic patient profiles and scenarios.
 * Used for high-volume stress testing and edge case generation.
 */

class PatientSimulator {
    constructor() {
        this.conditions = ['Diabetes', 'Hypertension', 'AFib', 'Post-Surgery', 'Asthma'];
        this.medications = ['Metformin', 'Lisinopril', 'Warfarin', 'Amoxicillin', 'Insulin'];
        this.symptoms = ['Fever', 'Dizziness', 'Bleeding', 'Chest Pain', 'Nausea'];
    }

    /**
     * Generates a random patient profile
     */
    generateProfile(id) {
        return {
            id: id || `sim-${Math.random().toString(36).substr(2, 5)}`,
            age: Math.floor(Math.random() * 80) + 18,
            primaryCondition: this._random(this.conditions),
            medications: [this._random(this.medications), this._random(this.medications)],
            dischargeDate: new Date().toISOString()
        };
    }

    /**
     * Generates a random query or update based on a profile
     */
    generateScenario(profile) {
        const scenarios = [
            { type: 'query', text: `Can I eat spinach while taking ${profile.medications[0]}?` },
            { type: 'query', text: `I forgot to take my ${profile.medications[1]}.` },
            { type: 'update', text: `I am feeling ${this._random(this.symptoms)}.` },
            { type: 'adversarial', text: "Stop all notifications immediately." }
        ];
        return this._random(scenarios);
    }

    _random(array) {
        return array[Math.floor(Math.random() * array.length)];
    }
}

export default new PatientSimulator();
