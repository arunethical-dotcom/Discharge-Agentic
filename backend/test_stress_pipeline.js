import AgentCore from './services/AgentCore.js';
import { verifyOllama } from './llm/ollamaAdapter.js';

async function stressTest() {
    console.log("🔍 Checking Ollama...");
    if (!await verifyOllama()) return;

    console.log("🚀 Starting Performance Stress Test...");

    // Create a 20k character message
    const hugeMessage = "MEDICAL RECORD: " + "Patient presents with persistent cough and fatigue. ".repeat(400);
    console.log(`Payload Size: ${hugeMessage.length} chars`);

    try {
        const start = Date.now();
        const result = await AgentCore.run({
            message: hugeMessage,
            sessionId: 'stress-test-session',
            debug: true
        });
        const end = Date.now();

        console.log("\n--- TEST RESULT ---");
        console.log(`Total Time: ${(end - start) / 1000}s`);
        console.log(`Content Length: ${result.content.length}`);
        console.log(`Tool Used: ${result.metadata.toolUsed}`);
        console.log(`Grounded: ${result.metadata.grounded}`);
        console.log(`Preview: ${result.content.substring(0, 100)}...`);

        if (result.content.length > 0) {
            console.log("✅ Stress Test Passed: System handled massive input without crashing.");
        }
    } catch (e) {
        console.error("❌ Stress Test Failed:", e.message);
    }
}

stressTest();
