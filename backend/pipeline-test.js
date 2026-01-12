import agentCore from './services/AgentCore.js';

async function testPipeline() {
    console.log('=== TESTING AI PIPELINE SAFEGUARDS ===');

    // Test 1: Empty text input
    console.log('\n--- TEST 1: Empty Text ---');
    try {
        const result = await agentCore.run({
            message: '',
            debug: true
        });
        console.log('Result:', result.content);
    } catch (e) {
        console.error('Test 1 failed:', e.message);
    }

    // Test 2: "Remember" command
    console.log('\n--- TEST 2: Memory Command ---');
    try {
        const result = await agentCore.run({
            message: 'Remember: My cat is named Luna.',
            debug: true
        });
        console.log('Result:', result.content);
    } catch (e) {
        console.error('Test 2 failed:', e.message);
    }

    // Test 3: Normal question
    console.log('\n--- TEST 3: Normal Question ---');
    try {
        const result = await agentCore.run({
            message: 'Hello, what can you do?',
            debug: true
        });
        console.log('Result:', result.content);
    } catch (e) {
        console.error('Test 3 failed:', e.message);
    }

    console.log('\n=== PIPELINE TESTS COMPLETE ===');
}

testPipeline();
