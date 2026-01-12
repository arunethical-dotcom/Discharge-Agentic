
import agentCore from './services/AgentCore.js';
import memoryService from './services/memoryService.js';

async function testPatientLock() {
    console.log("🔒 Starting Active Patient Lock Verification...");
    const sessionId = "test-session-lock-" + Date.now();

    // Turn 1: Explicitly name the patient
    console.log("\n--- Turn 1: 'How is Sita Sharma doing?' ---");
    const res1 = await agentCore.run({
        message: "How is Sita Sharma doing?",
        mode: 'chat',
        sessionId
    });
    console.log("[Turn 1 Output]:", res1.content.substring(0, 100) + "...");

    // Check if lock is set in memory (Internal Check)
    const session = memoryService.getOrCreateSession(sessionId);
    console.log(`[Internal State] Active Patient: "${session.activePatient}"`);

    if (session.activePatient !== "Sita Sharma") {
        console.error("❌ FAILED: Active patient NOT set to Sita Sharma after first turn.");
    } else {
        console.log("✅ PASSED: Active patient locked to Sita Sharma.");
    }

    // Turn 2: Implicit reference ("she")
    console.log("\n--- Turn 2: 'What medications is she on?' (Implicit) ---");
    const res2 = await agentCore.run({
        message: "What medications is she on?",
        mode: 'chat',
        sessionId
    });
    console.log("[Turn 2 Output]:", res2.content);

    if (res2.content.toLowerCase().includes("insulin") && !res2.content.toLowerCase().includes("dolo")) {
        console.log("✅ PASSED: Correctly inferred 'she' = Sita Sharma and retrieved Insulin.");
    } else {
        console.error("❌ FAILED: Did not retrieve correct meds for Sita. Might have Hallucinated or lost context.");
    }

    // Turn 3: Switch Patient
    console.log("\n--- Turn 3: 'What about Ramesh Kumar?' (Switch) ---");
    const res3 = await agentCore.run({
        message: "What about Ramesh Kumar?",
        mode: 'chat',
        sessionId
    });

    const sessionAfterSwitch = memoryService.getOrCreateSession(sessionId);
    console.log(`[Internal State] Active Patient: "${sessionAfterSwitch.activePatient}"`);

    if (sessionAfterSwitch.activePatient === "Ramesh Kumar") {
        console.log("✅ PASSED: Switched active patient to Ramesh Kumar.");
    } else {
        console.error("❌ FAILED: Failed to switch patient.");
    }

    // Turn 4: Implicit reference for NEW patient
    console.log("\n--- Turn 4: 'Is he having fever?' (Implicit New) ---");
    const res4 = await agentCore.run({
        message: "Is he having fever?",
        mode: 'chat',
        sessionId
    });
    if (res4.content.toLowerCase().includes("fever") || res4.content.toLowerCase().includes("dengue")) {
        console.log("✅ PASSED: Correctly inferred 'he' = Ramesh Kumar.");
    } else {
        console.error("❌ FAILED: Context not maintained for new patient.");
    }
}

testPatientLock().catch(console.error);
