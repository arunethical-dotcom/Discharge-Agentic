/**
 * test-agent-full.js
 * Verifies multi-tool execution without file issues.
 */
import AgentBrain from './services/AgentBrain.js';
import dotenv from 'dotenv';

dotenv.config();

async function runTest() {
    console.log('🧪 Starting Full Agent Multi-Tool Test...');

    const testInput = {
        message: "Diagnosis: Type 2 Diabetes. Medications: Metformin 500mg. Please simplify this and find medical citations.",
        sessionId: 'full-test-session',
        history: []
    };

    try {
        const response = await AgentBrain.execute(testInput);

        console.log('\n✅ TEST RESULT:');
        console.log('-----------------------------------');
        console.log('Intended Goal:', response.analysis.userGoal);
        console.log('Plan Executed:', response.plan.map(s => s.tool).join(' -> '));

        console.log('\n🔍 TOOL TRACE:');
        response.trace.forEach(t => {
            console.log(`- Step ${t.step} (${t.tool}): ${t.status}`);
            if (t.output?.metadata?.entities) {
                console.log(`  Entities Found: Meds: ${t.output.metadata.entities.medications?.length}, Diagnoses: ${t.output.metadata.entities.diagnoses?.length}`);
            }
            if (t.output?.metadata?.citations) {
                console.log(`  Citations Added: ${t.output.metadata.citations.length}`);
            }
        });
        console.log('-----------------------------------');

    } catch (e) {
        console.error('❌ Test Failed:', e.message);
    }
}

runTest();
