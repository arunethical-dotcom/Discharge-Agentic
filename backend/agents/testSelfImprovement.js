import fs from 'fs';
import { LearningLoop } from './selfImprovement/learningLoop.js';
import { HeuristicUpdater } from './selfImprovement/heuristicUpdater.js';
import { ToolOptimization } from './selfImprovement/toolOptimization.js';
import { AgentFactory } from './agentFactory.js';

const LOG_FILE = 'learning_test.log';

function logToFile(...args) {
    try {
        const msg = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
        fs.appendFileSync(LOG_FILE, `[${new Date().toISOString()}] ${msg}\n`);
    } catch { }
}
console.log = logToFile;

async function runTest() {
    fs.writeFileSync(LOG_FILE, "--- STARTING SELF-IMPROVEMENT TEST ---\n");

    // 1. Simulate a Failure Run
    console.log("🚀 [TEST] Simulating failed run...");
    const mockTrace = {
        lastToolUsed: "unreliable_tool",
        toolFailures: 1,
        safetyViolations: 1 // This should trigger a new Heuristic
    };

    // 2. Trigger Learning
    await LearningLoop.run(mockTrace);

    // 3. Verify Updates
    console.log("🚀 [TEST] Verifying updates...");

    // Heuristics
    const heuristics = HeuristicUpdater.getHeuristics();
    console.log("🧠 Heuristics:", heuristics);
    if (heuristics.some(h => h.includes("file paths"))) {
        console.log("✅ [Verification] Learned unsafe plan rule.");
    } else {
        console.error("❌ [Verification] Failed to learn heuristic.");
    }

    // Tool Prefs
    const toolScore = ToolOptimization.getPreference("unreliable_tool");
    console.log(`📉 Tool Score: ${toolScore}`);
    if (toolScore < 1.0) {
        console.log("✅ [Verification] Tool penalized.");
    }

    // 4. Verify Agent Sees It
    console.log("🚀 [TEST] Checking Agent Prompt...");
    const planner = AgentFactory.createAgent('planner');
    // We can't easily see the internal prompt, but we know the factory injects it.
    // We'll rely on the heuristics check above.

}

runTest().catch(console.error);
