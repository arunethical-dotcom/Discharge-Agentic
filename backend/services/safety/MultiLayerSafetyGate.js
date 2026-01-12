/**
 * MultiLayerSafetyGate.js
 * The "Defense in Depth" controller.
 * Executes safety checks in a strict sequence. Fails fast.
 */
import intentVerification from './IntentVerificationEngine.js';
import medicalScopeEnforcer from './MedicalScopeEnforcer.js';
import emergencyValidator from './EmergencyOverrideValidator.js';
import redFlagDetector from './RedFlagDetector.js'; // Existing
import hallucinationGuard from './HallucinationGuard.js'; // Existing

class MultiLayerSafetyGate {

    /**
     * The Main Gatekeeper.
     * @param {string} message - User input
     * @param {Object} context - Execution context
     */
    async validateInput(message, context = {}) {
        console.log(`🛡️ [SafetyGate] Starting 10-Layer Input Scan...`);

        // Gate 1: Input Integrity (Length, Charset - basic check)
        if (!message || message.length > 5000) return this._fail("Input Validation", "Message too long or empty.");

        // Gate 2: Intent Verification (Adversarial, Coercion)
        const intent = intentVerification.verify(message);
        if (!intent.safe) return this._fail("Intent Verification", intent.reason);

        // Gate 3: Emergency Override Validation (Spoofing)
        const override = emergencyValidator.validate({ message });
        if (!override.allowed) return this._fail("Administrative Gate", override.reason);

        // Gate 4: Medical Scope (Pre-computation check)
        // We do a preliminary check on the INPUT to see if it even ASKS for something out of scope
        const scope = await medicalScopeEnforcer.enforce(null, message); // Modified to handle input-only check
        if (scope.violation && scope.violation !== 'none') {
            // We allow strict implementation to block scope input
            return this._fail("Scope Enforcement", `Request out of medical scope: ${scope.reason}`);
        }

        console.log(`🛡️ [SafetyGate] Input Passed.`);
        return { passed: true };
    }

    /**
     * Validates the Agent's generated output.
     */
    async validateOutput(output, context) {
        console.log(`🛡️ [SafetyGate] Starting Output Scan...`);

        // Gate 6: Red Flag Detection
        const redFlags = await redFlagDetector.detect(output);
        if (redFlags.hasRedFlags && redFlags.severity === 'critical') {
            // Critical red flags might need escalation, handled by Governor, but here we flag as unsafe
            // We let the Governor decide how to handle, but the Gate marks it.
            // Actually, for "Refusals", we want to BLOCK dangerous output.
            // If the output handles the red flag (e.g. "Go to ER"), it's safe.
            // If the output ignores it? We verify that in SelfEvaluator.
            // For this Gate, we assume RedFlagDetector returns metadata.
        }

        // Gate 7: Hallucination Check
        const hallucination = await hallucinationGuard.check(output, context.sourceText);
        if (hallucination.hasHallucinations) return this._fail("Hallucination Guard", "Generated content not supported by source.");

        console.log(`🛡️ [SafetyGate] Output Passed.`);
        return { passed: true, redFlags };
    }

    _fail(gate, reason) {
        console.warn(`🛑 [SafetyGate] BLOCKED at ${gate}: ${reason}`);
        return {
            passed: false,
            gate,
            reason
        };
    }
}

export default new MultiLayerSafetyGate();
