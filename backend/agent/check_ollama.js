import fs from 'fs';

const LOG_FILE = 'ollama_health.log';
const URL = 'http://localhost:11434/api/tags';

async function check() {
    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        console.log("Pinging Ollama...");
        const response = await fetch(URL, { signal: controller.signal });
        const data = await response.json();

        fs.writeFileSync(LOG_FILE, `Status: OK\nModels: ${JSON.stringify(data)}`);
    } catch (error) {
        fs.writeFileSync(LOG_FILE, `Status: Error\nMessage: ${error.message}`);
    }
}

check();
