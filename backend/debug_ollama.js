import fetch from 'node-fetch'; // or use native if Node 18+

async function check() {
    try {
        console.log("Pinging Ollama...");
        const res = await fetch('http://localhost:11434/api/tags');
        console.log("Status:", res.status);
        const json = await res.json();
        console.log("Models:", JSON.stringify(json, null, 2));
    } catch (e) {
        console.error("FAILED:", e.message);
    }
}
check();
