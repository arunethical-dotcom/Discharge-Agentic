
import { generateSimplifiedDischarge } from './services/geminiClient.js';

const mockDischargeNotes = "Patient has high blood pressure.";

async function testRetrySuccess() {
    console.log("--- Test: Retry Success on 503 ---");
    let attempts = 0;
    const mockModel = {
        generateContent: async () => {
            attempts++;
            console.log(`[MockModel] Attempt ${attempts}`);
            if (attempts < 3) {
                throw { message: '503 Service Unavailable', status: 503 };
            }
            return {
                response: {
                    text: () => JSON.stringify({ summary: "Success" })
                }
            };
        }
    };

    try {
        const start = Date.now();
        const result = await generateSimplifiedDischarge(mockDischargeNotes, mockModel);
        const duration = Date.now() - start;
        console.log("Result:", result);
        console.log(`Duration: ${duration}ms`);
        if (attempts === 3) {
            console.log("PASS: Retried correctly and succeeded.");
        } else {
            console.log("FAIL: Did not retry expected number of times.");
        }
    } catch (err) {
        console.error("FAIL: Should have succeeded but caught error:", err);
    }
}

async function testMaxRetriesExceeded() {
    console.log("\n--- Test: Max Retries Exceeded ---");
    let attempts = 0;
    const mockModel = {
        generateContent: async () => {
            attempts++;
            console.log(`[MockModel] Attempt ${attempts}`);
            throw { message: '503 Service Unavailable', status: 503 };
        }
    };

    try {
        await generateSimplifiedDischarge(mockDischargeNotes, mockModel);
        console.log("FAIL: Should have thrown error after max retries.");
    } catch (err) {
        if (err.status === 503) {
            console.log(`PASS: Correctly threw 503 error after ${attempts} attempts.`);
        } else {
            console.log("FAIL: Threw unexpected error:", err);
        }
    }
}

async function runTests() {
    await testRetrySuccess();
    await testMaxRetriesExceeded();
}

runTests();
