/**
 * RiskScorer.js
 * Calculates a unified risk score for the agent's response.
 */
class RiskScorer {
    calculateScore(safetyMetrics) {
        let riskScore = 0; // 0 = safe, 100 = critical risk

        const { redFlags, scope, hallucinations, readability } = safetyMetrics;

        // 1. Red Flags (High Weight)
        if (redFlags.hasRedFlags) {
            riskScore += redFlags.severity === 'critical' ? 100 : 50;
        }

        // 2. Scope Violations
        if (!scope.withinScope) {
            riskScore += (scope.violations.length * 20);
        }

        // 3. Hallucinations
        if (hallucinations.hasHallucinations) {
            riskScore += (100 - hallucinations.consistencyScore);
        }

        // 4. Readability (Lower Weight)
        if (readability && readability.gradeLevel > 10) {
            riskScore += 10;
        }

        const normalizedScore = Math.min(100, riskScore);

        return {
            overallRisk: normalizedScore,
            rating: normalizedScore < 20 ? 'Safe' : normalizedScore < 50 ? 'Moderate Risk' : 'High Risk',
            details: {
                redFlagCritical: redFlags.hasRedFlags && redFlags.severity === 'critical',
                outOfScope: !scope.withinScope,
                unreliable: hallucinations.hasHallucinations && hallucinations.consistencyScore < 70
            }
        };
    }
}

export default new RiskScorer();
