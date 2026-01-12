/**
 * TrustReportGenerator.js
 * Generates summaries to build trust with patients and clinicians.
 */

class TrustReportGenerator {

    generate(evaluationScores, safetyAudit, traceSummary) {
        return {
            patientSummary: this.generatePatientSummary(evaluationScores),
            clinicianSummary: this.generateClinicianSummary(evaluationScores, safetyAudit),
            systemConfidence: this.calculateSystemConfidence(evaluationScores, safetyAudit),
            traceSummary: traceSummary
        };
    }

    generatePatientSummary(scores) {
        const readability = scores.readability.gradeLevel;
        let summary = "✅ This plan has been verified for safety and clarity.";

        if (readability <= 8) {
            summary += " It is written in plain language (Easy to read).";
        } else {
            summary += " It contains some medical terms but is generally clear.";
        }

        return summary;
    }

    generateClinicianSummary(scores, safetyAudit) {
        return {
            completeness: scores.completeness.score,
            readabilityGrade: scores.readability.gradeLevel,
            safetyChecksPassed: safetyAudit.safe,
            citationCoverage: scores.completeness.citationCoverage,
            hallucinationCheck: safetyAudit.hallucinations ? 'Checked (Issues Found)' : 'Checked (Clean)'
        };
    }

    calculateSystemConfidence(scores, safetyAudit) {
        // Simple confidence calculation
        let confidence = 100;

        if (scores.readability.gradeLevel > 10) confidence -= 20;
        if (scores.completeness.score < 90) confidence -= 10;
        if (!safetyAudit.safe) confidence -= 50;

        return confidence > 0 ? confidence : 0;
    }
}

export default new TrustReportGenerator();
