/**
 * test-complex-agent.js
 * Verifies multi-tool execution: pdfParser -> ner -> simplifier -> citations
 */
import AgentBrain from './services/AgentBrain.js';
import dotenv from 'dotenv';

dotenv.config();

async function runTest() {
    console.log('🧪 Starting Complex Agent Flow Test...');

    const testInput = {
        message: "Summarize this discharge paper and find citations for the diagnosis.",
        sessionId: 'complex-test-session',
        file: {
            originalname: 'discharge_diabetes.pdf',
            mimetype: 'application/pdf',
            buffer: Buffer.from('%PDF-1.4\n1 0 obj\n<< /Title (Discharge Summary) /Author (Dr. Smith) >>\nendobj\n2 0 obj\n<< /Type /Page /Contents 3 0 R >>\nendobj\n3 0 obj\n<< /Length 100 >>\nstream\nPatient has Type 2 Diabetes. Prescribed Metformin 500mg daily. Follow up in 2 weeks.\nendstream\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF')
        },
        history: []
    };

    try {
        const response = await AgentBrain.execute(testInput);

        console.log('\n✅ COMPLEX TEST RESULT:');
        console.log('-----------------------------------');
        console.log('Intended Goal:', response.analysis.userGoal);
        console.log('Plan Executed:', response.plan.map(s => s.tool).join(' -> '));
        console.log('Final Content Snippet:', response.result?.content?.substring(0, 200));

        console.log('\n🔍 TOOL TRACE:');
        response.trace.forEach(t => {
            console.log(`- Step ${t.step} (${t.tool}): ${t.status}`);
            if (t.output?.metadata?.entities) {
                console.log(`  Entities Found: ${Object.keys(t.output.metadata.entities).join(', ')}`);
            }
            if (t.output?.metadata?.citations) {
                console.log(`  Citations Added: ${t.output.metadata.citations.length}`);
            }
        });

        console.log('\n-----------------------------------');

    } catch (e) {
        console.error('❌ Test Failed:', e.message);
    }
}

runTest();
