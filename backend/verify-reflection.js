/**
 * Reflection Verification Script
 * Tests if the agent generates internal critiques (reflections) for its actions.
 */
import agentCore from './services/AgentCore.js';

async function runVerification() {
    console.log('🚀 Phase 6: Reflection Verification Start');

    const sessionId = 'reflection-test-' + Date.now();
    const goal = "Explain what an 'Acute Myocardial Infarction' is using very simple words a child would understand.";

    console.log(`\nGoal: "${goal}"`);

    const result = await agentCore.run({
        message: goal,
        sessionId: sessionId,
        mode: 'chat'
    });

    console.log('\n--- Results ---');
    console.log('Reflections Log:', JSON.stringify(result.metadata?.reflections, null, 2));
    console.log('Final Steps Completed:', JSON.stringify(result.metadata?.stepsCompleted, null, 2));

    console.log('\nFinal Output Snippet:', result.content.substring(0, 200) + '...');

    if (result.metadata?.reflections && result.metadata.reflections.length > 0) {
        console.log('\n✅ VERIFICATION PASSED: Agent successfully reflected on its own output!');
        const evaluation = result.metadata.reflections[0].evaluation;
        console.log(`   Evaluation Status: ${evaluation.status}`);
        console.log(`   Internal Reason: ${evaluation.reason}`);
    } else {
        console.warn('\n⚠️ VERIFICATION INCOMPLETE: No reflections found in metadata.');
    }
}

runVerification().catch(err => {
    console.error('❌ Verification Failed:', err);
});
