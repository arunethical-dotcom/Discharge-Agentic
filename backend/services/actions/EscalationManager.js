/**
 * EscalationManager.js
 * Handles risk escalation based on compliance analysis and safety rules.
 */
import complianceAnalyzer from './ComplianceAnalyzer.js';
import fs from 'fs';
import path from 'path';

const ESCALATIONS_PATH = path.join(process.cwd(), 'escalations.json');

class EscalationManager {
    constructor() {
        this.escalations = this.loadEscalations();
        this.escalationRules = this.defineRules();
    }

    loadEscalations() {
        if (fs.existsSync(ESCALATIONS_PATH)) {
            try {
                return JSON.parse(fs.readFileSync(ESCALATIONS_PATH, 'utf8'));
            } catch (e) {
                console.error('[EscalationManager] Failed to load escalations:', e.message);
                return [];
            }
        }
        return [];
    }

    saveEscalations() {
        try {
            fs.writeFileSync(ESCALATIONS_PATH, JSON.stringify(this.escalations, null, 2));
        } catch (e) {
            console.error('[EscalationManager] Failed to save escalations:', e.message);
        }
    }

    /**
     * Defines escalation rules
     */
    defineRules() {
        return {
            // Compliance-based escalations
            criticalNonCompliance: {
                trigger: (data) => data.adherenceRate < 50,
                urgency: 'high',
                action: 'Contact healthcare provider',
                message: 'Patient showing very low medication adherence (<50%)'
            },
            multipleConsecutiveMisses: {
                trigger: (data) => data.consecutiveMisses >= 3,
                urgency: 'high',
                action: 'Immediate follow-up required',
                message: 'Patient has missed 3+ consecutive critical medications'
            },
            decliningTrend: {
                trigger: (data) => data.trendDirection === 'declining' && data.adherenceRate < 70,
                urgency: 'medium',
                action: 'Schedule check-in call',
                message: 'Declining adherence trend detected'
            },

            // Symptom-based escalations (integrated with SafetyGovernor)
            emergencySymptoms: {
                trigger: (data) => data.symptomSeverity === 'critical',
                urgency: 'critical',
                action: 'Emergency guidance - Call 911',
                message: 'Patient reported critical symptoms'
            },
            concerningSymptoms: {
                trigger: (data) => data.symptomSeverity === 'high',
                urgency: 'high',
                action: 'Contact healthcare provider today',
                message: 'Patient reported concerning symptoms'
            }
        };
    }

    /**
     * Evaluates if escalation is needed
     */
    evaluate(userId, context = {}) {
        console.log(`[EscalationManager] Evaluating escalation for ${userId}...`);

        const complianceCheck = complianceAnalyzer.needsEscalation(userId);
        const triggeredRules = [];

        // Check compliance-based rules
        if (complianceCheck.needsEscalation) {
            const data = {
                adherenceRate: parseFloat(complianceCheck.riskLevel) || 0,
                consecutiveMisses: context.consecutiveMisses || 0,
                trendDirection: context.trendDirection || 'stable'
            };

            for (const [ruleName, rule] of Object.entries(this.escalationRules)) {
                if (rule.trigger(data)) {
                    triggeredRules.push({
                        rule: ruleName,
                        urgency: rule.urgency,
                        action: rule.action,
                        message: rule.message
                    });
                }
            }
        }

        // Check symptom-based rules
        if (context.symptoms) {
            const data = {
                symptomSeverity: context.symptomSeverity || 'none'
            };

            for (const [ruleName, rule] of Object.entries(this.escalationRules)) {
                if (ruleName.includes('Symptoms') && rule.trigger(data)) {
                    triggeredRules.push({
                        rule: ruleName,
                        urgency: rule.urgency,
                        action: rule.action,
                        message: rule.message
                    });
                }
            }
        }

        return {
            needsEscalation: triggeredRules.length > 0,
            triggeredRules,
            highestUrgency: this.getHighestUrgency(triggeredRules)
        };
    }

    /**
     * Creates an escalation
     */
    createEscalation(userId, evaluation, context = {}) {
        if (!evaluation.needsEscalation) {
            return null;
        }

        const escalation = {
            id: `escalation-${Date.now()}`,
            userId,
            triggeredRules: evaluation.triggeredRules,
            urgency: evaluation.highestUrgency,
            status: 'pending',
            context,
            createdAt: new Date().toISOString(),
            resolvedAt: null,
            resolution: null
        };

        this.escalations.push(escalation);
        this.saveEscalations();

        console.log(`[EscalationManager] Created ${escalation.urgency} escalation for ${userId}`);

        // Trigger notification based on urgency
        this.notifyEscalation(escalation);

        return escalation;
    }

    /**
     * Handles emergency escalation
     */
    handleEmergency(userId, symptoms, context = {}) {
        console.log(`[EscalationManager] EMERGENCY escalation for ${userId}`);

        const escalation = {
            id: `emergency-${Date.now()}`,
            userId,
            type: 'emergency',
            urgency: 'critical',
            symptoms,
            context,
            status: 'active',
            createdAt: new Date().toISOString(),
            guidance: this.getEmergencyGuidance(symptoms)
        };

        this.escalations.push(escalation);
        this.saveEscalations();

        // Immediate notification
        this.notifyEmergency(escalation);

        return escalation;
    }

    /**
     * Gets emergency guidance based on symptoms
     */
    getEmergencyGuidance(symptoms) {
        const dangerSigns = [
            'chest pain',
            'difficulty breathing',
            'severe bleeding',
            'loss of consciousness',
            'stroke symptoms',
            'severe allergic reaction'
        ];

        const hasDangerSign = dangerSigns.some(sign =>
            symptoms.toLowerCase().includes(sign)
        );

        if (hasDangerSign) {
            return {
                action: 'CALL 911 IMMEDIATELY',
                message: '🚨 This is a medical emergency. Call 911 or go to the nearest emergency room.',
                doNotWait: true
            };
        }

        return {
            action: 'Contact healthcare provider urgently',
            message: '⚠️ Please contact your healthcare provider immediately or visit urgent care.',
            doNotWait: false
        };
    }

    /**
     * Notifies appropriate parties of escalation
     */
    notifyEscalation(escalation) {
        // In production, this would integrate with notification systems
        console.log(`🚨 [ESCALATION NOTIFICATION] Urgency: ${escalation.urgency}`);
        console.log(`   User: ${escalation.userId}`);
        console.log(`   Rules: ${escalation.triggeredRules.map(r => r.rule).join(', ')}`);

        // Stub for notification service integration
        // - Send to healthcare provider dashboard
        // - Send alert to patient
        // - Log in audit trail
    }

    /**
     * Notifies emergency
     */
    notifyEmergency(escalation) {
        console.log(`🚨🚨🚨 [EMERGENCY] User: ${escalation.userId}`);
        console.log(`   Symptoms: ${escalation.symptoms}`);
        console.log(`   Guidance: ${escalation.guidance.action}`);

        // In production:
        // - Display emergency banner in app
        // - Send push notification
        // - Alert emergency contacts
        // - Log in safety audit trail
    }

    /**
     * Resolves an escalation
     */
    resolveEscalation(escalationId, resolution) {
        const escalation = this.escalations.find(e => e.id === escalationId);
        if (!escalation) {
            throw new Error(`Escalation ${escalationId} not found`);
        }

        escalation.status = 'resolved';
        escalation.resolvedAt = new Date().toISOString();
        escalation.resolution = resolution;

        this.saveEscalations();
        console.log(`[EscalationManager] Escalation ${escalationId} resolved`);

        return escalation;
    }

    /**
     * Gets highest urgency level from triggered rules
     */
    getHighestUrgency(triggeredRules) {
        const urgencyLevels = { critical: 4, high: 3, medium: 2, low: 1 };

        if (triggeredRules.length === 0) return 'low';

        const highest = triggeredRules.reduce((max, rule) => {
            return urgencyLevels[rule.urgency] > urgencyLevels[max] ? rule.urgency : max;
        }, 'low');

        return highest;
    }

    /**
     * Gets active escalations for a user
     */
    getActiveEscalations(userId) {
        return this.escalations.filter(e =>
            e.userId === userId &&
            (e.status === 'pending' || e.status === 'active')
        );
    }
}

export default new EscalationManager();
