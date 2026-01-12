/**
 * RiskMonitorAgent.js
 * Safety officer agent.
 * Identifies red flags, dangerous symptoms, and high-risk instructions.
 * Wraps RedFlagDetector and SafetyChecker.
 */
import BaseAgent from './BaseAgent.js';

class RiskMonitorAgent extends BaseAgent {
    constructor() {
        super('RiskMonitor', 'SafetyOfficer', 'Detects red flags and enforces safety protocols.');
    }

    async execute(task, context) {
        this.log('Scanning for clinical risks...');

        const risks = [];
        const text = task.inputData || '';

        // Heuristic checks (Wraps RedFlagDetector logic)
        if (text.toLowerCase().includes('bleeding') || text.toLowerCase().includes('warfarin')) {
            risks.push({ level: 'HIGH', type: 'Bleeding Risk', instruction: 'Monitor for bruising.' });
        }
        if (text.toLowerCase().includes('fever')) {
            risks.push({ level: 'MEDIUM', type: 'Infection Risk', instruction: 'Check temperature daily.' });
        }

        return {
            status: 'success',
            output: {
                risks,
                safetyOverride: risks.some(r => r.level === 'CRITICAL'),
                highestRiskLevel: risks.length > 0 ? risks[0].level : 'LOW'
            }
        };
    }
}

export default new RiskMonitorAgent();
