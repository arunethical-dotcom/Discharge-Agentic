
import { callLLM, verifyOllama } from './llm/ollamaAdapter.js';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const LOG_FILE = 'stream_test_out.txt';
function log(msg) {
    fs.appendFileSync(LOG_FILE, msg + '\n');
    console.log(msg);
}

async function testStream() {
    if (fs.existsSync(LOG_FILE)) fs.unlinkSync(LOG_FILE);
    log('Verifying Ollama...');
    const up = await verifyOllama();
    if (!up) {
        log('Ollama not running.');
        return;
    }

    log('Testing callLLM with streaming accumulation...');
    try {
        const response = await callLLM('Say "The stream is working"');
        log('--- FINAL RESPONSE ---');
        log(response);
        log('----------------------');

        if (response.toLowerCase().includes('working')) {
            log('✅ PASS: Stream accumulated correctly.');
        } else {
            log('❌ FAIL: Response content unexpected.');
        }
    } catch (e) {
        log('❌ FAIL: Error during callLLM: ' + e.message);
        if (e.stack) log(e.stack);
    }
}

testStream();
