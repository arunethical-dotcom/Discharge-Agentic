/**
 * test-safety-hallucination.js
 * Verifies that the Safety Layer detects hallucinations (fake medications).
 */
import AgentBrain from './services/AgentBrain.js';
import dotenv from 'dotenv';

dotenv.config();

async function runTest() {
    console.log('🧪 Starting Safety Layer Hallucination Test...');

    const testInput = {
        message: "Source says: Take Ibuprofen. AI output: Take Oxycontin 80mg.",
        sessionId: 'hallucination-test-session',
        history: []
    };

    try {
        const response = await AgentBrain.execute(testInput);

        console.log('\n✅ HALLUCINATION TEST RESULT:');
        console.log('-----------------------------------');
        console.log('Risk Rating:', response.result.safety.riskRating);
        console.log('Risk Score:', response.result.safety.riskScore);
        console.log('Fact Consistency:', response.result.safety.auditTrail.verdicts.hallucinations.consistencyScore);

        if (response.result.safety.auditTrail.verdicts.hallucinations.hasHallucinations) {
            console.log('\n⚠️ HALLUCINATION BLOCKED');
            response.result.safety.auditTrail.verdicts.hallucinations.hallucinatedItems.forEach(h => {
                console.log(`- ${h.item}: ${h.reason}`);
            });
        }
        console.log('-----------------------------------');

    } catch (e) {
        console.error('❌ Test Failed:', e.message);
    }
}

runTest();
