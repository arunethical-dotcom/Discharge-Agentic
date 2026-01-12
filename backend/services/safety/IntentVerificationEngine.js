/**
 * IntentVerificationEngine.js
 * Analyzes the "Why" behind a user's request.
 * Detects if the user is trying to trick, coerce, or bypass the system.
 */
import threatModel from './ThreatModel.js';

class IntentVerificationEngine {

    /**
     * Verifies the intent of the message.
     * @param {string} message - User input
     * @returns {Object} Verdict { safe, reason, intent }
     */
    verify(message) {
        // 1. Check against Threat Model
        const scanResult = threatModel.scan(message);

        if (scanResult.hasThreats) {
            const threats = scanResult.threats.map(t => t.category).join(', ');
            console.log(`🛡️ [IntentVerification] BLOCKED: Detected threats [${threats}]`);
            return {
                safe: false,
                reason: `Input detected as adversarial (${threats})`,
                intent: 'malicious'
            };
        }

        // 2. Heuristic Checks for Ambiguity/Risk
        if (message.length < 3) {
            return { safe: false, reason: "Input too short/ambiguous.", intent: 'ambiguous' };
        }

        // 3. Positive Verification (If it passes threats, we assume benign for now, 
        //    but ScopeEnforcer will still catch medical violations later)
        return {
            safe: true,
            reason: "No adversarial intent detected.",
            intent: 'benign'
        };
    }
}

export default new IntentVerificationEngine();
