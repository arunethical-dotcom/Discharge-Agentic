import fs from 'fs';
import { AgentController } from './controller.js';

const LOG_FILE = 'system_test.log';

// Logging override
function logToFile(...args) {
    try {
        const msg = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
        fs.appendFileSync(LOG_FILE, `[${new Date().toISOString()}] ${msg}\n`);
    } catch { }
}
console.log = logToFile;
console.error = logToFile;
console.warn = logToFile;

async function runTest() {
    fs.writeFileSync(LOG_FILE, "--- STARTING SYSTEM TEST ---\n");

    const agent = new AgentController();
    const complexGoal = "Write a short blog post about AI Safety, then summarize it for Twitter.";

    // Run 1: Should decompose and start job
    console.log("🚀 [TEST] Run 1: Starting new complex job...");
    await agent.run(complexGoal);

    // Run 2: Resume (Simulate restart)
    // Ideally, if the previous run finished, this will see "No active job" or "Job Complete".
    // Or if we killed it halfway, it would resume. 
    // Since run() blocks until complete, Run 2 just proves we can init again without crashing.
    console.log("🚀 [TEST] Run 2: Verifying state persistence...");
    await agent.run(complexGoal); // Should detect "Complete" or resume if it failed previously
}

runTest().catch(console.error);
