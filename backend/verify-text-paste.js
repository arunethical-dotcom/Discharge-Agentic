
import agentCore from './services/AgentCore.js';
import memoryService from './services/memoryService.js';

async function verifyTextPaste() {
    console.log("📝 Starting Text Paste Verification...");
    const sessionId = "test-text-paste-" + Date.now();

    const dischargeText = `
Hospital Name: CityCare Multispeciality Hospital
Patient Name: Mr. Rajesh Kumar
Patient ID: CC-20260112-045
Age/Gender: 56 / Male
Date of Admission: 2026-01-05
Date of Discharge: 2026-01-12
Attending Physician: Dr. Anjali Mehra
Department: Cardiology

1. Admission Summary
Mr. Rajesh Kumar was admitted with complaints of acute chest pain...
    `;

    console.log("\n--- Turn 1: Paste Text Report ---");
    const res1 = await agentCore.run({
        message: dischargeText,
        mode: 'chat',
        sessionId
    });

    console.log("[Output]:", res1.content.substring(0, 150) + "...");

    // Check Active Patient
    const session = memoryService.getOrCreateSession(sessionId);
    console.log(`[Session] Active Patient: ${session.activePatient}`);

    if (session.activePatient === "Mr. Rajesh Kumar" || session.activePatient === "Rajesh Kumar") {
        console.log("✅ PASSED: Automatically detected patient from text.");
    } else {
        console.error("❌ FAILED: Did not detect patient.");
    }

    if (!res1.content.includes("cannot answer")) {
        console.log("✅ PASSED: Proceeded to summarize/answer.");
    } else {
        console.error("❌ FAILED: Blocked by safety guard.");
    }
}

verifyTextPaste().catch(console.error);
