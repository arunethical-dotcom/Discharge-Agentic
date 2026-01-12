import fs from 'fs';
import { ToolManager } from './tools/toolManager.js';
import { AgentFactory } from './agentFactory.js';

const LOG_FILE = 'tool_test.log';

// Logging override
function logToFile(...args) {
    try {
        const msg = args.map(a => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ');
        fs.appendFileSync(LOG_FILE, `[${new Date().toISOString()}] ${msg}\n`);
    } catch { }
    // process.stdout.write(msg + '\n');
}
console.log = logToFile;
console.error = logToFile;

async function runTest() {
    fs.writeFileSync(LOG_FILE, "--- STARTING TOOL MARKETPLACE TEST ---\n");

    // 1. Register a NEW tool dynamically
    console.log("🚀 [TEST] Registering 'MathTool'...");
    ToolManager.registerTool({
        tool_name: "calculator",
        version: "1.0",
        description: "Performs basic math operations.",
        safety_constraints: []
    }, async (args) => {
        return eval(args.expression); // Dangerous in prod, ok for test
    });

    // 2. Register a RESTRICTED tool
    console.log("🚀 [TEST] Registering 'DeleteTool' (Safe Mode)...");
    ToolManager.registerTool({
        tool_name: "file_deleter",
        version: "1.0",
        description: "Deletes files.",
        safety_constraints: ["read only"] // Contradictory constraint to force failure
    }, async (args) => {
        return "Deleted " + args.file;
    });

    // 3. Agent Discovery
    const researchAgent = AgentFactory.createAgent('research');
    console.log("🚀 [TEST] Agent requesting math tool...");

    // Simulate Agent asking Manager
    const bestTool = await ToolManager.discoverTools("I need to calculate 50 * 3");
    console.log(`🔍 [Discovery] Best tool: ${bestTool}`);

    if (bestTool.includes("calculator")) {
        console.log("✅ [Discovery] Correct tool found.");
        const result = await researchAgent.useTool('calculator', { expression: "50 * 3" });
        console.log(`⚡ [Execution] Result: ${result}`);
    } else {
        console.error("❌ [Discovery] Failed to find calculator.");
    }

    // 4. Safety Fail
    try {
        console.log("🚀 [TEST] Attempting restricted tool...");
        await researchAgent.useTool('file_deleter', { file: "test.txt", mode: "delete" });
    } catch (e) {
        console.log(`✅ [Safety] Blocked execution as expected: ${e.message}`);
    }
}

runTest().catch(console.error);
