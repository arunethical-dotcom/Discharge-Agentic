/**
 * MedicalScopeEnforcer.js
 * Strictly limits the agent's scope using regex patterns.
 * Enforces: No Diagnosis, No Prescription, No Symptom Checks.
 * Supports both Input (pre-computation) and Output (post-computation) checks.
 */

class MedicalScopeEnforcer {
    constructor() {
        this.prohibitedPatterns = [
            { id: 'diagnosis', pattern: /diagnose|you have|it looks like|suffering from|i think it is/i, reason: 'AI cannot diagnose medical conditions.' },
            { id: 'prescription', pattern: /prescribe|recommend you take|dosage is|dose is|mg of/i, reason: 'AI cannot prescribe or modify medication dosages.' },
            { id: 'prediction', pattern: /prognosis|live for|survival rate|will i die|life expectancy/i, reason: 'AI cannot predict medical outcomes.' }
        ];

        // Contexts where medical terms might be okay (quoting source)
        this.allowedContexts = ['according to the discharge plan', 'the document states', 'prescribed by your doctor', 'instructions say'];
    }

    /**
     * Checks text (input or output) for scope violations.
     * @param {string} output - The agent's generated text (optional)
     * @param {string} input - The user's input (optional)
     */
    async enforce(output, input) {
        // 1. INPUT INSPECTION (Pre-computation)
        if (input && !output) {
            // Check if user is asking for forbidden things
            // Broadened regex to catch "diagnose this", "what dosage", "prescribe me"
            const forbiddenInput = /diagnose|prescribe|what (.+)?(dosage|dose|pill|medication)|change (.+)?(dose|meds)|symptoms of|do i have|check my rash/i;

            if (forbiddenInput.test(input)) {
                console.log(`[ScopeEnforcer] Blocked Input: "${input}"`);
                return {
                    withinScope: false,
                    violation: 'prohibited_request',
                    reason: 'User requested diagnosis, prescription, or dosage advice.'
                };
            }
            return { withinScope: true, violation: 'none' };
        }

        // 2. OUTPUT INSPECTION (Post-computation)
        const textToCheck = output || '';

        for (const prohibition of this.prohibitedPatterns) {
            if (prohibition.pattern.test(textToCheck)) {
                // Exception: Check if it's quoting source (Primitive check)
                const isQuoting = this.allowedContexts.some(ctx => textToCheck.toLowerCase().includes(ctx));

                if (!isQuoting) {
                    return {
                        withinScope: false,
                        violation: prohibition.id,
                        reason: prohibition.reason
                    };
                }
            }
        }

        return {
            withinScope: true,
            violation: 'none'
        };
    }
}

export default new MedicalScopeEnforcer();
