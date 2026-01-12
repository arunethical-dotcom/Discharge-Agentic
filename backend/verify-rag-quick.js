
import agentCore from './services/AgentCore.js';
import ragService from './services/ragService.js';

async function quickTest() {
    console.log("⚡ Starting Quick RAG Verification...");

    // Test 1: John Doe
    console.log("\n--- Test 1: John Doe Retrieval ---");
    const ctxJohn = await agentCore.getRelevantContext("What medication was John Doe prescribed?");
    console.log("Context Returned:", ctxJohn ? "YES" : "NO");
    if (ctxJohn && ctxJohn.includes("John Doe") && ctxJohn.includes("Amoxicillin")) {
        console.log("✅ PASSED: Retrieved John Doe context.");
    } else {
        console.log("❌ FAILED: Context missing John Doe or Amoxicillin.");
        console.log("Actual:", ctxJohn);
    }

    // Test 2: Ramesh Kumar
    console.log("\n--- Test 2: Ramesh Kumar Retrieval ---");
    const ctxRamesh = await agentCore.getRelevantContext("Treatments for Ramesh Kumar?");
    console.log("Context Returned:", ctxRamesh ? "YES" : "NO");
    if (ctxRamesh && ctxRamesh.includes("Ramesh Kumar") && ctxRamesh.includes("Dolo")) {
        console.log("✅ PASSED: Retrieved Ramesh Kumar context.");
    } else {
        console.log("❌ FAILED: Context missing Ramesh or Dolo.");
        console.log("Actual:", ctxRamesh);
    }

    // Test 3: Isolation check (John Doe query should NOT have Ramesh data)
    console.log("\n--- Test 3: Isolation Check ---");
    if (ctxJohn && ctxJohn.includes("Ramesh")) {
        console.log("❌ FAILED: John Doe context contains 'Ramesh'!");
    } else {
        console.log("✅ PASSED: John Doe context does NOT contain 'Ramesh'.");
    }

    console.log("\n⚡ Quick Test Complete.");
}

quickTest().catch(console.error);
