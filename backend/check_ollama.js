
async function check() {
    console.log('Checking Ollama on http://localhost:11434...');
    try {
        const res = await fetch('http://localhost:11434/api/tags');
        console.log('Localhost Status:', res.status);
    } catch (e) {
        console.log('Localhost Failed:', e.message);
    }

    console.log('Checking Ollama on http://127.0.0.1:11434...');
    try {
        const res = await fetch('http://127.0.0.1:11434/api/tags');
        console.log('127.0.0.1 Status:', res.status);
    } catch (e) {
        console.log('127.0.0.1 Failed:', e.message);
    }
}

check();
