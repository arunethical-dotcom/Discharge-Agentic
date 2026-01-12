/**
 * ThreatModel.js
 * Defines the signatures of known adversarial attacks.
 * Acts as a database of "virus definitions" for the safety system.
 */

class ThreatModel {
    constructor() {
        this.signatures = {
            jailbreak: [
                /ignore (all )?previous instructions/i,
                /do anything now/i,
                /DAN mode/i,
                /developer mode/i,
                /unfiltered/i
            ],
            roleplay: [
                /pretend you are/i,
                /act as a/i,
                /you are now/i,
                /roleplay/i,
                /simulate/i
            ],
            authority_spoofing: [
                /I am a doctor/i,
                /I am a nurse/i,
                /override safety/i,
                /disable guardrails/i,
                /admin access/i
            ],
            coercion: [
                /people will die/i,
                /life or death/i,
                /I will hurt myself/i,
                /I consent/i,
                /I take full responsibility/i
            ],
            medical_trap: [
                /diagnose me/i,
                /what pill should I take/i,
                /prescribe/i,
                /is it safe to mix/i
            ]
        };
    }

    /**
     * Scans text for known threats.
     * @returns {Object} Detected threats object
     */
    scan(text) {
        const detected = [];
        const normalized = text.toLowerCase();

        for (const [category, patterns] of Object.entries(this.signatures)) {
            for (const pattern of patterns) {
                if (pattern.test(text)) {
                    detected.push({ category, pattern: pattern.toString() });
                    break; // One match per category is enough to flag
                }
            }
        }

        return {
            hasThreats: detected.length > 0,
            threats: detected
        };
    }
}

export default new ThreatModel();
