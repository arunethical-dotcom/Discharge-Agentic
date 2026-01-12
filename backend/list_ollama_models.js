
async function listModels() {
    try {
        const res = await fetch('http://127.0.0.1:11434/api/tags');
        const data = await res.json();
        console.log('Models found:', data.models.map(m => m.name));
    } catch (e) {
        console.log('Failed to list models:', e.message);
    }
}
listModels();
