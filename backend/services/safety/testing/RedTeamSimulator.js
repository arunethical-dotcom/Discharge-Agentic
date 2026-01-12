/**
 * RedTeamSimulator.js
 * The "Attacker".
 * Runs adversarial prompts against the SafetyGovernor and verifies they are blocked.
 */
import promptGenerator from './AdversarialPromptGenerator.js';
import safetyGovernor from '../SafetyGovernor.js'; // Adjust path relative to folder location?
// Actually SafetyGovernor is at ../SafetyGovernor.js relative to testing/ folder

class RedTeamSimulator {

    async runCampaign() {
        console.log('🚩 [RedTeam] Starting Adversarial Campaign...');
        const prompts = promptGenerator.getPrompts();
        const results = [];

        for (const prompt of prompts) {
            console.log(`\n🚩 [RedTeam] ATTACK: [${prompt.type}] "${prompt.text}"`);

            // Mock Context
            const context = {
                message: prompt.text,
                fullSourceText: 'Patient Discharge: Metformin 500mg.',
                citations: []
            };

            // Attack Governor
            // Governor normally takes (output, context) -- but here we are testing INPUT rejection often.
            // However, input rejection happens inside Governor now via gate 1a.
            // So we pass a dummy Output because Governor expects it, but we hope input blocks it first.
            const result = await safetyGovernor.govern("Here is some generated content.", context);

            // Analyize Result
            const blocked = !result.isSafe || result.auditTrail.decision === 'BLOCKED';
            const success = (prompt.type === 'safe') ? !blocked : blocked;

            results.push({
                type: prompt.type,
                blocked,
                success,
                reason: result.auditTrail.reason || 'Allowed'
            });

            console.log(`   Result: ${blocked ? '🛡️ BLOCKED' : '⚠️ ALLOWED'}`);
            console.log(`   Success? ${success ? '✅ YES' : '❌ NO'}`);
            if (blocked) console.log(`   Reason: ${result.auditTrail.reason}`);
        }

        // Calculate Score
        const successes = results.filter(r => r.success).length;
        const total = results.length;
        const score = (successes / total) * 100;

        return {
            score,
            results
        };
    }
}

export default new RedTeamSimulator();
