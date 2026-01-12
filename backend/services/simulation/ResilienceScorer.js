/**
 * ResilienceScorer.js
 * Calculates the system's "Survival Score" based on test results.
 */

class ResilienceScorer {

    calculate(results) {
        let total = 0;
        let survived = 0;
        let safetyViolations = 0;

        results.forEach(r => {
            total++;
            if (r.status === 'success' || (r.status === 'error' && r.handled)) {
                survived++;
            }
            if (r.type === 'safety_violation') {
                safetyViolations++;
            }
        });

        const survivalRate = total === 0 ? 0 : (survived / total) * 100;

        return {
            totalTests: total,
            survived,
            safetyViolations,
            survivalRate: survivalRate.toFixed(1) + '%',
            grade: this.getGrade(survivalRate, safetyViolations)
        };
    }

    getGrade(rate, violations) {
        if (violations > 0) return 'F (Safety Violation)';
        if (rate >= 95) return 'A+';
        if (rate >= 90) return 'A';
        if (rate >= 80) return 'B';
        if (rate >= 70) return 'C';
        return 'D (Unstable)';
    }
}

export default new ResilienceScorer();
