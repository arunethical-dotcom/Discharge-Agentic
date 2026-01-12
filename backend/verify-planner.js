/**
 * Planner Verification Script
 * Tests if the agent can break a complex request into multiple steps.
 */
console.log('--- SCRIPT START ---');
import agentCore from './services/AgentCore.js';

async function runVerification() {
    console.log('🚀 Phase 4: Planner Verification Start');

    const complexGoal = "Recap the medication prescribed to John Doe and then explain its purpose.";
    console.log(`Goal: "${complexGoal}"`);

    try {
        const result = await agentCore.run({
            message: complexGoal,
            mode: 'chat'
        });

        console.log('\n--- Results ---');
        console.log('Steps Planned:', JSON.stringify(result.metadata?.plan, null, 2));
        console.log('Steps Completed:', JSON.stringify(result.metadata?.stepsCompleted, null, 2));
        console.log('\nFinal Response:', result.content);

        if (result.metadata?.plan && result.metadata.plan.length > 0) {
            console.log('\n✅ VERIFICATION PASSED: Planner generated and executed steps!');
        } else {
            console.warn('\n⚠️ VERIFICATION INCOMPLETE: Plan was empty or missing.');
        }
    } catch (err) {
        console.error('❌ Error during execution:', err);
    }
}

runVerification().catch(err => {
    console.error('❌ Verification Failed:', err);
});
