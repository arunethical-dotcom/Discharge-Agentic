
import fs from 'fs';

async function testGenerate() {
    const OLLAMA_BASE_URL = 'http://127.0.0.1:11434';
    const payload = {
        model: 'mistral:latest',
        prompt: 'Say hello',
        stream: false
    };

    fs.writeFileSync('test_gen_output.txt', 'Testing POST /api/generate...\n');
    try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const text = await response.text();
            fs.appendFileSync('test_gen_output.txt', `Error: ${response.status} ${response.statusText} ${text}\n`);
        } else {
            const data = await response.json();
            fs.appendFileSync('test_gen_output.txt', `Success: ${data.response}\n`);
        }
    } catch (e) {
        fs.appendFileSync('test_gen_output.txt', `Failed: ${e.message}\n`);
    }
}

await testGenerate();
