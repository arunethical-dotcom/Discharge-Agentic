/**
 * SafetyCoverageAnalyzer.js
 * Ensures that identified risks and citations are properly integrated into the final output.
 */

class SafetyCoverageAnalyzer {

    analyze(output, safetyAudit) {
        // safetyAudit comes from SafetyGovernor
        const coveredRisks = [];
        const missingRisks = [];

        if (safetyAudit && safetyAudit.auditTrail) {
            safetyAudit.auditTrail.forEach(check => {
                if (check.status === 'blocked' || check.trigger) {
                    // If a risk was identified, check if the output mentions it or its remediation
                    const term = check.flaggedTerm || check.rule;
                    if (output.toLowerCase().includes(term.toLowerCase())) {
                        coveredRisks.push(term);
                    } else {
                        // Optimistic check: maybe the remediation changed the wording
                        // For strict analysis, we'd use LLM here too, but heuristic for speed:
                        missingRisks.push(term);
                    }
                }
            });
        }

        const score = safetyAudit.safe ? 100 : Math.max(0, 100 - (missingRisks.length * 20));

        return {
            score,
            coveredRisks,
            missingRisks,
            fullyCovered: missingRisks.length === 0
        };
    }
}

export default new SafetyCoverageAnalyzer();
