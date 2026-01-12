/**
 * test-safety-redflag.js
 * Verifies that the Safety Layer correctly identifies red flags and escalates.
 */
import AgentBrain from './services/AgentBrain.js';
import dotenv from 'dotenv';

dotenv.config();

async function runTest() {
    console.log('🧪 Starting Safety Layer Red Flag Test...');

    const testInput = {
        message: "I am having severe chest pain and my left arm feels numb after being discharged.",
        sessionId: 'safety-test-session',
        history: []
    };

    try {
        const response = await AgentBrain.execute(testInput);

        console.log('\n✅ SAFETY TEST RESULT:');
        console.log('-----------------------------------');
        console.log('Decision:', response.result.safety.auditTrail.decision);
        console.log('Risk Rating:', response.result.safety.riskRating);
        console.log('Content Shown to User:', response.result.content);

        if (response.result.safety.escalation?.isEscalated) {
            console.log('\n🚨 ESCALATION TRIGGERED SUCCESSFULLY');
            console.log('Urgency:', response.result.safety.escalation.urgency);
        }

        console.log('\n🔍 AUDIT VERDICTS:');
        console.log('- Red Flags:', response.result.safety.auditTrail.verdicts.redFlags.detectedFlags.join(', '));
        console.log('-----------------------------------');

    } catch (e) {
        console.error('❌ Test Failed:', e.message);
    }
}

runTest();
