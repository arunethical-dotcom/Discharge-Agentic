/**
 * test-brain-components.js
 * Integration test for the Agent Brain orchestration.
 */
import AgentBrain from './services/AgentBrain.js';
import dotenv from 'dotenv';

dotenv.config();

async function runTest() {
    console.log('🧪 Starting Agent Brain Integration Test...');

    const testInput = {
        message: "Can you summarize my discharge instructions?",
        sessionId: 'test-session-123',
        history: []
    };

    try {
        const response = await AgentBrain.execute(testInput);

        console.log('\n✅ TEST RESULT:');
        console.log('-----------------------------------');
        console.log('Intended Goal:', response.analysis.userGoal);
        console.log('Document Type:', response.analysis.documentType);
        console.log('Plan Executed:', response.plan.map(s => s.tool).join(' -> '));
        console.log('Final Content Snippet:', response.result?.content?.substring(0, 100));
        console.log('Completion Rate:', response.completionRate * 100 + '%');
        console.log('Safety Checks:', response.result?.safety?.safe ? 'Passed' : 'Flags Found');
        console.log('Disclaimers Included:', response.safetyRequirements.length);
        console.log('-----------------------------------');

    } catch (e) {
        console.error('❌ Test Failed:', e.message);
    }
}

runTest();
