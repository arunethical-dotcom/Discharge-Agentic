/**
 * Memory Verification Script
 * Tests LTM (Remembering facts) and STM (Session state).
 */
import agentCore from './services/AgentCore.js';
import memoryService from './memoryService.js';
import fs from 'fs';

async function runVerification() {
    console.log('🚀 Phase 5: Memory Verification Start');

    const sessionId = 'test-session-' + Date.now();

    // 1. Test Fact Learning (LTM)
    console.log('\n--- 1. Testing Long-Term Memory (LTM) ---');
    const factPrompt = "Remember: My grandmother prefers large print documents and very simple explanations because of her cataracts.";
    console.log(`Action: ${factPrompt}`);

    await agentCore.run({
        message: factPrompt,
        sessionId: sessionId
    });

    // Verify file exists
    if (fs.existsSync('./memoryDb.json')) {
        console.log('✅ memoryDb.json created.');
        const db = JSON.parse(fs.readFileSync('./memoryDb.json', 'utf8'));
        console.log(`   LTM Size: ${db.length} facts.`);
    }

    // 2. Test Fact Recall
    console.log('\n--- 2. Testing Recall ---');
    const query = "I need to explain the recent document to my grandmother. How should I do it?";
    console.log(`Query: "${query}"`);

    const result = await agentCore.run({
        message: query,
        sessionId: sessionId
    });

    console.log('\n--- Result ---');
    console.log('Memory Used:', result.metadata?.memoryUsed);
    console.log('Response:', result.content);

    if (result.content.toLowerCase().includes('simple') || result.content.toLowerCase().includes('large print')) {
        console.log('\n✅ VERIFICATION PASSED: Agent recalled the personal preference from LTM!');
    } else {
        console.warn('\n⚠️ VERIFICATION INCOMPLETE: Agent did not mention the specific preference.');
    }
}

runVerification().catch(err => {
    console.error('❌ Verification Failed:', err);
});
