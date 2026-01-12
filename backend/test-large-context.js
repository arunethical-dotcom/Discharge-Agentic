import AgentCore from './services/AgentCore.js';
import dotenv from 'dotenv';
dotenv.config();

async function runTest() {
    console.log("🧪 Starting Large Context Verification Test...");

    // Create a massive string (30k chars)
    const massiveInput = "This is a test of the emergency broadcast system. ".repeat(700);
    console.log(`Input size: ${massiveInput.length} chars`);

    try {
        const result = await AgentCore.run({
            message: massiveInput,
            mode: 'chat',
            sessionId: 'test-verification-session'
        });

        console.log("\n✅ Test Passed!");
        console.log("Agent Output:", result.content);
        console.log("Metadata:", result.metadata);

    } catch (error) {
        console.error("\n❌ Test Failed:", error.message);
        if (error.cause) console.error("Cause:", error.cause);
    }
}

runTest();
