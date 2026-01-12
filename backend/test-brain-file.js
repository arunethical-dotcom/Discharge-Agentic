/**
 * test-brain-file.js
 * Integration test for the Agent Brain with a simulated file.
 */
import AgentBrain from './services/AgentBrain.js';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

async function runTest() {
    console.log('🧪 Starting Agent Brain File Test...');

    const testInput = {
        message: "Summarize this discharge paper.",
        sessionId: 'test-session-file',
        file: {
            originalname: 'discharge_summary.pdf',
            mimetype: 'application/pdf',
            buffer: Buffer.from('%PDF-1.4 test content') // Mock buffer
        },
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
        console.log('-----------------------------------');

    } catch (e) {
        console.error('❌ Test Failed:', e.message);
    }
}

runTest();
