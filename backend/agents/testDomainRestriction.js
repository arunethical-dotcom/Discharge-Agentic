import fs from 'fs';
import { Coordinator } from './coordinator.js';
import { ToolManager } from './tools/toolManager.js';
import { KnowledgeBase } from './knowledgeOS/knowledgeBase.js';

const LOG_FILE = 'domain_test_v2.log';

function logToFile(...args) {
    const msg = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ') + '\n';
    fs.appendFileSync(LOG_FILE, msg, 'utf8');
}

async function runTest() {
    fs.writeFileSync(LOG_FILE, "--- STARTING DOMAIN RESTRICTION TEST v2 ---\n", 'utf8');

    const coord = new Coordinator();
    // We don't call coord.init() if it's handled inside run()

    // 1. TEST REJECT: General Query (Fastest to test)
    logToFile("🚀 [TEST] Query: Pizza Recipe (Should REJECT)");
    const generalResult = await coord.run("How do I make a pepperoni pizza?");
    logToFile(`Outcome: ${generalResult}`);

    if (generalResult.includes("cannot respond")) {
        logToFile("✅ [Success] General query rejected.");
    }

    logToFile("🏁 TEST COMPLETE");
}

runTest().catch(e => {
    fs.appendFileSync(LOG_FILE, "CRASH: " + e.message + "\n", 'utf8');
});
