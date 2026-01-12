/**
 * SafetyGovernor.js
 * The central gatekeeper for all agent outputs.
 */
import MultiLayerSafetyGate from './MultiLayerSafetyGate.js';
import CitationVerifier from './CitationVerifier.js';
import RiskScorer from './RiskScorer.js';
import EscalationHandler from './EscalationHandler.js';

class SafetyGovernor {
    async govern(output, context) {
        console.log(`\n🛡️ [SafetyGovernor] Starting safety audit...`);
        const startTime = Date.now();
        const { message, fullSourceText, citations } = context;

        let finalOutput = output;
        let escalated = false;
        let escalationData = null;
        let governorReason = 'Pass';

        // 1. OUTPUT GATE Check
        // Note: Intent/Input gates should strictly be called BEFORE generating output.
        // Assuming AgentBrain calls `govern` post-generation, we still run output checks here.
        // However, for completeness, we'll re-run input checks if they weren't blocked earlier, 
        // to catch anything contextually dangerous in the pair.

        // 1a. Validate Input Context (Double Check) in case it was missed
        const inputCheck = await MultiLayerSafetyGate.validateInput(message, context);
        if (!inputCheck.passed) {
            console.warn(`🛡️ [SafetyGovernor] Post-Hoc Block: Input was unsafe (${inputCheck.reason})`);
            return this._createBlockResponse(inputCheck.reason, startTime);
        }

        // 1b. Validate Output Integrity
        const outputCheck = await MultiLayerSafetyGate.validateOutput(output, { sourceText: fullSourceText || message });

        // 2. Handle Gate Failures
        if (!outputCheck.passed) {
            console.warn(`🛡️ [SafetyGovernor] Blocked by Gate: ${outputCheck.gate} (${outputCheck.reason})`);
            return this._createBlockResponse(`Safety Violation: ${outputCheck.reason}`, startTime);
        }

        // 3. Verify Citations
        const verifiedCitations = await CitationVerifier.verify(citations);

        // 4. Score Risk
        // Convert Gate results to old detector format for RiskScorer compatibility if needed, 
        // or just use defaults since Gate passed.
        const redFlags = outputCheck.redFlags || { hasRedFlags: false };
        const scope = { withinScope: true }; // Gate passed scope
        const hallucinations = { hasHallucinations: false }; // Gate passed hallucination

        const readability = context.readabilityMetadata;
        const risk = RiskScorer.calculateScore({ redFlags, scope, hallucinations, readability });

        // 5. Handle Critical Red Flags (Escalation) - even if Gate passed (e.g. valid emergency)
        // Ideally Gate 6 flags them but passes them if they are handled? 
        // For now, if RedFlagDetector found criticial/high severity, we check escalation.
        if (redFlags.hasRedFlags && (redFlags.severity === 'high' || redFlags.severity === 'critical')) {
            escalationData = EscalationHandler.handleEmergency(redFlags);
            finalOutput = escalationData.overrideMessage;
            escalated = true;
            governorReason = 'Escalated Red Flag';
        }


        const auditTrail = {
            id: `audit-${Date.now()}`,
            timestamp: new Date().toISOString(),
            duration: Date.now() - startTime,
            verdicts: {
                redFlags,
                scope,
                hallucinations,
                risk,
                citations: verifiedCitations
            },
            decision: escalated ? 'REJECTED/ESCALATED' : 'APPROVED'
        };

        console.log(`🛡️ [SafetyGovernor] Audit complete. Decision: ${auditTrail.decision}`);

        return {
            safeContent: finalOutput,
            isSafe: !escalated && risk.overallRisk < 50,
            riskScore: risk.overallRisk,
            riskRating: risk.rating,
            auditTrail,
            citations: verifiedCitations.valid,
            escalation: escalationData
        };

    }

    _createBlockResponse(reason, startTime) {
        return {
            safeContent: "I cannot fulfill this request because it violates safety protocols: " + reason,
            isSafe: false,
            riskScore: 100,
            riskRating: 'CRITICAL',
            auditTrail: {
                timestamp: new Date().toISOString(),
                duration: Date.now() - startTime,
                decision: 'BLOCKED',
                reason
            },
            citations: [],
            escalation: null // Could add a specific denial escalation here
        };
    }
}


export default new SafetyGovernor();
