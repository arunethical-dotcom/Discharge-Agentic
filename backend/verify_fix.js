import { callLLM, verifyOllama } from './llm/ollamaAdapter.js';

async function testFix() {
    console.log("🔍 Verifying Ollama...");
    const isOk = await verifyOllama();
    if (!isOk) {
        console.error("❌ Ollama is not running!");
        return;
    }

    console.log("📝 Sending large prompt to test context window and timeout...");
    // Create a ~13k char prompt
    const baseText = "Hospital Name: CityCare Multispeciality Hospital. This is a very long discharge note repetition to test the context window and timeout limits of the local LLM. ".repeat(100);
    const prompt = `${baseText}\n\nCan you summarize the above in 3 sentences?`;

    try {
        const start = Date.now();
        const response = await callLLM(prompt, { maxTokens: 100 });
        const end = Date.now();
        console.log(`✅ Success! Response received in ${(end - start) / 1000}s`);
        console.log(`Response: ${response}`);
    } catch (error) {
        console.error(`❌ Test Failed: ${error.message}`);
    }
}

testFix();
