/**
 * AI Stability Test
 * Verifies that the fallback logic works when a model ID is invalid.
 */

import dotenv from 'dotenv';
import { generateResponse } from './services/geminiClient.js';

dotenv.config();

async function runTest() {
    console.log('🧪 Starting AI Stability Test...');

    // Override env with an invalid model to force fallback
    process.env.GEMINI_MODEL = 'this-model-does-not-exist-12345';

    try {
        console.log('📡 Sending test query with invalid model in ENV...');
        const response = await generateResponse({
            prompt: 'Respond with the word "STABLE" only.',
            history: []
        });

        console.log('✅ Fallback Success!');
        console.log(`🤖 Model response: ${response}`);

        if (response.toUpperCase().includes('STABLE')) {
            console.log('✨ Test PASSED: Fallback mechanism is working correctly.');
        } else {
            console.log('⚠️ Test PARTIAL: Received response but not the expected content.');
        }
    } catch (error) {
        console.error('❌ Test FAILED: Fallback failed to recover.');
        console.error(error);
        process.exit(1);
    }
}

runTest();
