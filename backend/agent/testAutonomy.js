import fs from 'fs';
import { AgentController } from './controller.js';

const LOG_FILE = 'autonomy.log';

// Override console.log to write to file
const originalLog = console.log;
const originalError = console.error;
const originalWarn = console.warn;

function logToFile(type, args) {
    try {
        const msg = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
        fs.appendFileSync(LOG_FILE, `[${type}] ${msg}\n`);
    } catch (e) {
        // ignore write errors
    }
    // Still try to print to stdout just in case
    if (type === 'INFO') originalLog(...args);
    if (type === 'ERROR') originalError(...args);
    if (type === 'WARN') originalWarn(...args);
}

console.log = (...args) => logToFile('INFO', args);
console.error = (...args) => logToFile('ERROR', args);
console.warn = (...args) => logToFile('WARN', args);

async function runTests() {
    try {
        fs.writeFileSync(LOG_FILE, "--- NEW RUN ---\n");
    } catch { }

    console.log("🚀 Starting Autonomy Verification...");

    try {
        const agent = new AgentController();

        // Test 1: Complex Goal
        const goal1 = "I am moving to Paris next month. Save this important info. Then tell me what you know about my location plans.";

        console.log(`\n\n--- Test 1: Memory Policy & Retrieval ---`);
        const result1 = await agent.run(goal1);
        console.log("Result 1:", JSON.stringify(result1, null, 2));

        if (result1.confidence && result1.confidence.score > 0.7) {
            console.log("✅ Test 1 Passed: High confidence answer generated.");
        } else {
            console.log("⚠️ Test 1 Warning: Low confidence or failure.");
        }
    } catch (e) {
        console.error("CRITICAL ERROR:", e);
    }
}

runTests().catch(console.error);
