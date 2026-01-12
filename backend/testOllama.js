/**
 * testOllama.js
 * Test harness for Local LLM Adapter
 */

import { callLLM } from './llm/ollamaAdapter.js';

async function runTest() {
    console.log('🧪 Starting Local LLM Test...');
    console.log('Target: http://localhost:11434');

    try {
        console.log('\n--- Test 1: Simple Prompt ---');
        const response = await callLLM('Why is the sky blue?', { temperature: 0.1 });
        console.log('🤖 Response:\n', response);

        console.log('\n--- Test 2: System Prompt & JSON ---');
        const jsonResponse = await callLLM('List 3 distinct colors.', {
            systemPrompt: 'You are a data assistant. Output valid JSON in the format { colors: [] }.',
            jsonMode: true,
            temperature: 0.1
        });
        console.log('🤖 JSON Response:\n', jsonResponse);

        // Verify JSON parsing
        try {
            const parsed = JSON.parse(jsonResponse);
            console.log('✅ JSON Validated:', parsed);
        } catch (e) {
            console.error('❌ JSON Validation Failed');
        }

        console.log('\n✅ Test Harness Completed Successfully.');

    } catch (error) {
        console.error('\n❌ TEST FAILED:', error.message);
        console.log('\nTroubleshooting:');
        console.log('1. Is Ollama installed?');
        console.log('2. Is Ollama running? (ollama serve)');
        console.log('3. Did you pull the model? (ollama pull mistral)');
    }
}

runTest();
