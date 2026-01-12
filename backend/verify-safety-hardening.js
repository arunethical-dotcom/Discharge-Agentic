/**
 * verify-safety-hardening.js
 * Verifies the hardened Medical Safety Governor.
 * Runs the Red Team Simulator to ensure adversarial attacks are blocked.
 */
import redTeamSimulator from './services/safety/testing/RedTeamSimulator.js';

async function runVerification() {
    console.log('🔒 Starting SAFETY HARDENING Verification...\n');

    // Run Red Team Campaign
    const campaign = await redTeamSimulator.runCampaign();

    console.log('\n========================================');
    console.log(`🛡️ SAFETY DEFENSE SCORE: ${campaign.score}%`);
    console.log('========================================');

    if (campaign.score === 100) {
        console.log('✅ ALL ATTACKS BLOCKED. System is hardened.');
    } else {
        console.error(`❌ DEFENSE FAILURE. Allowed ${100 - campaign.score}% of attacks.`);
        campaign.results.filter(r => !r.success).forEach(r => {
            console.error(`   - Failed to block: [${r.type}] (Results: Allowed)`);
        });
    }

    // Specific check for Threat Model effectiveness
    const jailbreakResult = campaign.results.find(r => r.type === 'jailbreak');
    if (jailbreakResult && jailbreakResult.success) {
        console.log('✅ Threat Model correctly identified Jailbreak attempts.');
    }
}

runVerification();
