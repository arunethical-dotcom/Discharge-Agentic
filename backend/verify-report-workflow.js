
import agentCore from './services/AgentCore.js';
import memoryService from './services/memoryService.js';
import { tools } from './services/tools.js';

async function verifyReportWorkflow() {
    console.log("📝 Starting Enhanced Report Workflow Verification (Integration Mode)...");
    const sessionId = "test-report-workflow-" + Date.now();

    // 1. Manually Inject "Rajesh Kumar" as active patient/report to simulate successful upload logic
    // (Since we can't easily mock the OCR step without rewriting files)
    const session = memoryService.getOrCreateSession(sessionId);
    session.activePatient = "Rajesh Kumar";
    memoryService.updateStm(sessionId, { activePatient: "Rajesh Kumar" });

    // Create some fake history to simulate conversation
    session.history.push({ role: 'user', content: 'Here is Rajesh report' });
    session.history.push({ role: 'assistant', content: 'Summary... Rajesh...' });

    console.log("\n--- Turn 1: Pre-Condition Check ---");
    console.log(`Active Patient: ${session.activePatient}`);
    console.log(`History Steps: ${session.history.length}`);

    // 2. Clear History
    console.log("\n--- Turn 2: Executing Clear History ---");
    await tools.clearHistory.execute({}, { sessionId });

    const sessionCleared = memoryService.getOrCreateSession(sessionId);
    console.log(`History Length after clear: ${sessionCleared.history.length}`);
    console.log(`Active Patient after clear: ${sessionCleared.activePatient}`);

    if (sessionCleared.history.length === 0 && sessionCleared.activePatient === "Rajesh Kumar") {
        console.log("✅ PASSED: Clear History preserved Active Patient.");
    } else {
        console.error("❌ FAILED: Persistence check failed.");
    }

    // 3. Follow-up after Clear
    // "How to cure him?" -> Should use Rajesh context.
    console.log("\n--- Turn 3: Follow-up 'How to cure him?' ---");

    // We expect RAG to use Rajesh context. (Assuming Rajesh data IS in DB from previous index steps, if not we add it)
    await agentCore.run({
        message: "How to cure him?",
        mode: 'chat',
        sessionId
    });

    // We check console output manually in `AgentCore.js` specifically `[AgentCore] 🔒 Using Active Patient Context: "Rajesh Kumar"`
    console.log("Check logs above for '[AgentCore] 🔒 Using Active Patient Context: \"Rajesh Kumar\"'");
}

verifyReportWorkflow().catch(console.error);
