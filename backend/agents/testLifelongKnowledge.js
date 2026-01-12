import fs from 'fs';
import { Coordinator } from './coordinator.js';
import { KnowledgeBase } from './knowledgeOS/knowledgeBase.js';

const LOG_FILE = 'lifelong_test.log';

function logToFile(...args) {
    try {
        const msg = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
        fs.appendFileSync(LOG_FILE, `[${new Date().toISOString()}] ${msg}\n`);
    } catch { }
}
console.log = logToFile;

async function runTest() {
    fs.writeFileSync(LOG_FILE, "--- STARTING LIFELONG KNOWLEDGE TEST ---\n");

    // Cleanup previous failed state if any
    try { fs.unlinkSync('knowledge_os.json'); } catch { }

    const coord = new Coordinator();
    await coord.init();

    // 1. Run Session 1
    console.log("🚀 [TEST] Session 1: Executing task...");
    await coord.run("Write a plan for a new garden.");

    // 2. Verify Session persistence
    await KnowledgeBase.init();
    const state1 = KnowledgeBase.getState();
    console.log(`📊 [Verification] Session Count: ${state1.sessions}`);

    // 3. Run Session 2
    console.log("🚀 [TEST] Session 2: Resuming lifelong learning...");
    await coord.run("Update the garden plan with sunflowers.");

    const state2 = KnowledgeBase.getState();
    console.log(`📊 [Verification] New Session Count: ${state2.sessions}`);
    console.log(`🧠 [Verification] Accumulated Knowledge:`, state2.skills);

    if (state2.sessions > 1) {
        console.log("✅ [Success] Knowledge OS persisted across sessions.");
    } else {
        console.error("❌ [Failure] Knowledge OS did not persist correctly.");
    }
}

runTest().catch(e => {
    console.log("CRASH:", e.message);
    logToFile("CRASH:", e.message, e.stack);
});
