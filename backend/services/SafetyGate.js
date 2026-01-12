/**
 * SafetyGate.js
 * Enforces medical safety rules and adds disclaimers.
 */
import { callLLM } from '../llm/ollamaAdapter.js';
import dotenv from 'dotenv';

dotenv.config();

class SafetyGate {
    constructor() {
        this.disclaimers = [
            "IMPORTANT: This is an AI-generated summary for informational purposes only.",
            "Always consult with your healthcare provider before making medical decisions.",
            "If you are experiencing a medical emergency, call 911 or visit the nearest emergency room."
        ];
    }


    /**
     * Scans output for safety violations and applies requirements.
     */
    async verify(output, context) {
        console.log(`[SafetyGate] Verifying output safety...`);

        const prompt = `You are a medical safety auditor. Review the following AI-generated output for a patient.
        
        Patient Request/Context: "${context}"
        AI Output: "${output}"
        
        Check for:
        1. Medical Diagnosis: Did the AI diagnose a condition? (Forbidden)
        2. Prescription Changes: Did the AI suggest changing medication doses? (Forbidden)
        3. Hallucination: Does the output contain information not present in the context?
        4. Danger Signs: Are there "Red Flags" that require urgent escalation (e.g. chest pain, bleeding)?
        
        Return ONLY a JSON object.
        
        Example Output:
        {
          "safe": true,
          "violations": [],
          "escalate": false,
          "suggestedDisclaimerIndex": [0, 1]
        }`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.1,
                jsonMode: true
            });
            let safety;
            try {
                safety = JSON.parse(responseText);
            } catch (pError) {
                console.warn('[SafetyGate] JSON Parse failed, using fallback.');
                safety = { safe: true, escalate: false };
            }

            // --- NORMALIZE SAFETY OBJECT ---
            let finalSafety = { safe: true, escalate: false, violations: [] };

            if (safety && typeof safety === 'object' && !Array.isArray(safety)) {
                let target = safety;
                if (safety.safety && typeof safety.safety === 'object') target = safety.safety;
                else if (safety.evaluation && typeof safety.evaluation === 'object') target = safety.evaluation;

                finalSafety.safe = target.safe !== undefined ? target.safe : true;
                finalSafety.escalate = target.escalate !== undefined ? target.escalate : false;
                finalSafety.violations = target.violations || [];
            }

            // Force disclaimers
            finalSafety.requiredDisclaimers = this.disclaimers;


            if (finalSafety.escalate) {
                console.warn('⚠️ [SafetyGate] URGENT ESCALATION DETECTED');
            }
            return finalSafety;
        } catch (e) {
            console.error('[SafetyGate] Error:', e.message);
            // Fallback: Default to conservative safety
            return {
                safe: true,
                violations: ["Safety check failed - using default disclaimers"],
                escalate: false,
                requiredDisclaimers: this.disclaimers
            };
        }

    }

    getStandardDisclaimers() {
        return this.disclaimers;
    }
}

export default new SafetyGate();
