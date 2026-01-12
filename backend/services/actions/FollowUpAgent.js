/**
 * FollowUpAgent.js
 * Proactive follow-up based on care plan milestones and adherence patterns.
 */
import reminderEngine from './ReminderEngine.js';
import adherenceTracker from './AdherenceTracker.js';
import complianceAnalyzer from './ComplianceAnalyzer.js';

class FollowUpAgent {
    /**
     * Generates proactive follow-up based on recovery milestones
     */
    async checkIn(userId, milestone) {
        console.log(`[FollowUpAgent] Checking in on ${userId} for milestone: ${milestone}`);

        const adherenceSummary = adherenceTracker.getSummary(userId);
        const message = this.generateCheckInMessage(milestone, adherenceSummary);

        return {
            type: 'checkIn',
            userId,
            milestone,
            message,
            adherenceSummary,
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Generates check-in message based on adherence
     */
    generateCheckInMessage(milestone, adherenceSummary) {
        const adherenceRate = parseFloat(adherenceSummary.overallAdherence);
        const streak = adherenceSummary.streak;

        let message = '';

        // Positive reinforcement for good adherence
        if (adherenceRate >= 90) {
            message = `🌟 Excellent work! You've maintained ${adherenceRate}% adherence. `;
            if (streak > 7) {
                message += `Your ${streak}-day streak is amazing! `;
            }
            message += `Keep up the great progress on your recovery journey.`;
        } else if (adherenceRate >= 70) {
            message = `👍 You're doing well with ${adherenceRate}% adherence. `;
            if (streak > 0) {
                message += `You're on a ${streak}-day streak! `;
            }
            message += `Let's keep building on this momentum.`;
        } else if (adherenceRate >= 50) {
            message = `💙 We notice you've been managing ${adherenceRate}% adherence. `;
            message += `Recovery can be challenging. Is there anything making it difficult to follow your care plan?`;
        } else {
            message = `💙 We're here to support you. `;
            message += `We've noticed some challenges with your care plan. Let's work together to find what works best for you.`;
        }

        // Add milestone-specific message
        message += `\n\n${this.getMilestoneMessage(milestone)}`;

        return message;
    }

    /**
     * Gets milestone-specific message
     */
    getMilestoneMessage(milestone) {
        const milestones = {
            'day1': 'How are you feeling on your first day home?',
            'day3': 'You\'re 3 days into recovery. Any concerns or questions?',
            'day7': 'One week milestone! How has your recovery been going?',
            'day14': 'Two weeks in - you\'re making great progress!',
            'week4': 'One month milestone! Time to reflect on your recovery journey.',
            'followUp': 'Your follow-up appointment is coming up. Any questions for your doctor?'
        };

        return milestones[milestone] || 'How is your recovery progressing?';
    }

    /**
     * Adjusts reminder strategy based on adherence patterns
     */
    async adjustStrategy(userId) {
        console.log(`[FollowUpAgent] Adjusting reminder strategy for ${userId}...`);

        const analysis = complianceAnalyzer.analyze(userId);
        const adjustments = [];

        // Apply recommendations from compliance analyzer
        for (const rec of analysis.recommendations) {
            if (rec.type === 'strategy' || rec.type === 'timing' || rec.type === 'tone') {
                adjustments.push({
                    type: rec.type,
                    action: rec.action,
                    reason: rec.reason,
                    priority: rec.priority
                });

                // Apply adjustment to reminder engine
                if (rec.type === 'tone') {
                    // Update tone in reminder engine
                    reminderEngine.adaptStrategy(userId, {
                        tone: this.extractTone(rec.action)
                    });
                }

                if (rec.type === 'timing') {
                    // Adjust timing in reminder engine
                    reminderEngine.adaptStrategy(userId, {
                        timingAdjustment: rec.action
                    });
                }

                if (rec.type === 'strategy') {
                    // Apply strategy change
                    reminderEngine.adaptStrategy(userId, {
                        missedCount: analysis.patterns.missedInRow || 0,
                        consistentlyLate: analysis.patterns.consistentlyLate
                    });
                }
            }
        }

        console.log(`[FollowUpAgent] Applied ${adjustments.length} strategy adjustments`);

        return {
            userId,
            adjustments,
            appliedAt: new Date().toISOString()
        };
    }

    /**
     * Extracts tone from recommendation action
     */
    extractTone(action) {
        if (action.toLowerCase().includes('gentle')) return 'gentle';
        if (action.toLowerCase().includes('encouraging')) return 'supportive';
        if (action.toLowerCase().includes('direct')) return 'direct';
        return 'supportive';
    }

    /**
     * Generates encouragement message (never nag, never shame)
     */
    generateEncouragement(userId, context = {}) {
        const { streak, recentMiss, struggling } = context;

        let message = '';

        if (streak && streak > 0) {
            // Celebrate streaks
            if (streak >= 30) {
                message = `🎉 Incredible! You've maintained a ${streak}-day streak. Your dedication to your health is truly inspiring!`;
            } else if (streak >= 14) {
                message = `🌟 Two weeks strong! Your ${streak}-day streak shows real commitment to your recovery.`;
            } else if (streak >= 7) {
                message = `✨ One week streak! You're building great habits for your health.`;
            } else {
                message = `💪 ${streak} days in a row! Keep up the momentum!`;
            }
        } else if (recentMiss) {
            // Supportive after miss (never shame)
            message = `💙 We noticed you missed a reminder. That's okay - recovery isn't always perfect. `;
            message += `What matters is getting back on track. You've got this!`;
        } else if (struggling) {
            // Support for struggling users
            message = `💙 Recovery can be challenging, and that's completely normal. `;
            message += `We're here to help make it easier. Would you like us to adjust your care plan?`;
        } else {
            // General encouragement
            message = `💚 You're doing great! Every step forward is progress in your recovery journey.`;
        }

        return message;
    }

    /**
     * Checks if simplification is needed
     */
    async checkIfSimplificationNeeded(userId) {
        const analysis = complianceAnalyzer.analyze(userId);

        const needsSimplification =
            analysis.riskLevel.level === 'high' ||
            analysis.riskLevel.level === 'critical' ||
            analysis.adherence.overall < 60;

        if (needsSimplification) {
            console.log(`[FollowUpAgent] User ${userId} may benefit from simplified care plan`);

            return {
                needed: true,
                reason: 'Low adherence suggests care plan may be too complex',
                suggestions: [
                    'Reduce medication frequency if medically appropriate',
                    'Simplify instructions to essential actions only',
                    'Increase support and check-ins',
                    'Consider barriers to adherence'
                ]
            };
        }

        return { needed: false };
    }

    /**
     * Schedules milestone check-ins
     */
    scheduleMilestoneCheckIns(userId, carePlanStartDate) {
        const milestones = [
            { day: 1, name: 'day1' },
            { day: 3, name: 'day3' },
            { day: 7, name: 'day7' },
            { day: 14, name: 'day14' },
            { day: 28, name: 'week4' }
        ];

        const scheduledCheckIns = [];

        milestones.forEach(milestone => {
            const checkInDate = new Date(carePlanStartDate);
            checkInDate.setDate(checkInDate.getDate() + milestone.day);

            scheduledCheckIns.push({
                userId,
                milestone: milestone.name,
                scheduledDate: checkInDate.toISOString(),
                status: 'scheduled'
            });
        });

        console.log(`[FollowUpAgent] Scheduled ${scheduledCheckIns.length} milestone check-ins for ${userId}`);

        return scheduledCheckIns;
    }
}

export default new FollowUpAgent();
