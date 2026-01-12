/**
 * ComplianceAnalyzer.js
 * Analyzes adherence data to identify risks and generate recommendations.
 */
import adherenceTracker from './AdherenceTracker.js';

class ComplianceAnalyzer {
    /**
     * Analyzes compliance and generates risk assessment
     */
    analyze(userId, days = 7) {
        console.log(`[ComplianceAnalyzer] Analyzing compliance for ${userId}...`);

        const summary = adherenceTracker.getSummary(userId, days);
        const riskLevel = this.assessRisk(summary);
        const recommendations = this.generateRecommendations(summary, riskLevel);

        return {
            userId,
            period: summary.period,
            adherence: {
                medication: summary.medication,
                activity: summary.activity,
                overall: summary.overallAdherence
            },
            patterns: summary.patterns,
            riskLevel,
            recommendations,
            generatedAt: new Date().toISOString()
        };
    }

    /**
     * Assesses risk level based on adherence data
     */
    assessRisk(summary) {
        const medicationRate = parseFloat(summary.medication.rate);
        const patterns = summary.patterns;

        let riskScore = 0;
        let riskFactors = [];

        // Low medication adherence
        if (medicationRate < 50) {
            riskScore += 40;
            riskFactors.push('Very low medication adherence (<50%)');
        } else if (medicationRate < 70) {
            riskScore += 25;
            riskFactors.push('Low medication adherence (<70%)');
        } else if (medicationRate < 85) {
            riskScore += 10;
            riskFactors.push('Moderate medication adherence (<85%)');
        }

        // Consistent morning misses
        if (patterns.morningMisses > 3) {
            riskScore += 15;
            riskFactors.push('Frequently missing morning medications');
        }

        // Declining streak
        if (patterns.streakDays === 0) {
            riskScore += 20;
            riskFactors.push('No current adherence streak');
        }

        // Consistently late
        if (patterns.consistentlyLate) {
            riskScore += 10;
            riskFactors.push('Consistently taking medications late');
        }

        // Determine risk level
        let level = 'low';
        if (riskScore >= 50) {
            level = 'critical';
        } else if (riskScore >= 30) {
            level = 'high';
        } else if (riskScore >= 15) {
            level = 'medium';
        }

        return {
            level,
            score: riskScore,
            factors: riskFactors
        };
    }

    /**
     * Generates actionable recommendations
     */
    generateRecommendations(summary, riskLevel) {
        const recommendations = [];

        // Medication-specific recommendations
        if (parseFloat(summary.medication.rate) < 85) {
            recommendations.push({
                type: 'strategy',
                priority: 'high',
                action: 'Increase reminder frequency',
                reason: 'Low medication adherence detected'
            });

            recommendations.push({
                type: 'tone',
                priority: 'medium',
                action: 'Switch to gentle, encouraging tone',
                reason: 'User may be struggling with adherence'
            });
        }

        // Pattern-based recommendations
        if (summary.patterns.morningMisses > 3) {
            recommendations.push({
                type: 'timing',
                priority: 'high',
                action: 'Send morning reminders 30 minutes earlier',
                reason: 'Frequent morning medication misses'
            });

            recommendations.push({
                type: 'strategy',
                priority: 'medium',
                action: 'Add pre-reminder for morning medications',
                reason: 'User needs advance notice for morning routine'
            });
        }

        if (summary.patterns.eveningMisses > 3) {
            recommendations.push({
                type: 'timing',
                priority: 'high',
                action: 'Send evening reminders earlier (before dinner)',
                reason: 'Frequent evening medication misses'
            });
        }

        // Streak-based encouragement
        if (summary.patterns.streakDays > 7) {
            recommendations.push({
                type: 'encouragement',
                priority: 'low',
                action: `Celebrate ${summary.patterns.streakDays}-day streak`,
                reason: 'Positive reinforcement for good adherence'
            });
        } else if (summary.patterns.streakDays === 0) {
            recommendations.push({
                type: 'support',
                priority: 'high',
                action: 'Simplify care plan or check for barriers',
                reason: 'User has no active adherence streak'
            });
        }

        // Critical risk escalation
        if (riskLevel.level === 'critical') {
            recommendations.push({
                type: 'escalation',
                priority: 'critical',
                action: 'Consider escalation to healthcare provider',
                reason: 'Very low adherence poses health risk'
            });
        }

        return recommendations;
    }

    /**
     * Generates a compliance report
     */
    generateReport(userId, days = 30) {
        const analysis = this.analyze(userId, days);

        const report = {
            title: `Compliance Report - ${userId}`,
            period: analysis.period,
            summary: {
                overallAdherence: `${analysis.adherence.overall}%`,
                riskLevel: analysis.riskLevel.level,
                streak: `${analysis.patterns.streakDays} days`
            },
            details: {
                medicationAdherence: analysis.adherence.medication,
                activityAdherence: analysis.adherence.activity,
                patterns: analysis.patterns
            },
            riskAssessment: analysis.riskLevel,
            recommendations: analysis.recommendations,
            generatedAt: analysis.generatedAt
        };

        return report;
    }

    /**
     * Checks if escalation is needed
     */
    needsEscalation(userId, days = 7) {
        const analysis = this.analyze(userId, days);

        return {
            needsEscalation: analysis.riskLevel.level === 'critical' || analysis.riskLevel.level === 'high',
            riskLevel: analysis.riskLevel.level,
            reasons: analysis.riskLevel.factors,
            recommendations: analysis.recommendations.filter(r => r.type === 'escalation')
        };
    }
}

export default new ComplianceAnalyzer();
