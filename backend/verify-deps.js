import fs from 'fs';
async function check() {
    const deps = ['@google/generative-ai', 'express', 'multer', 'pdf-parse', 'tesseract.js', 'dotenv'];
    let out = '';
    for (const dep of deps) {
        try {
            await import(dep);
            out += `✅ ${dep} OK\n`;
        } catch (e) {
            out += `❌ ${dep} FAILED: ${e.message}\n`;
        }
    }
    fs.writeFileSync('deps_out_v2.txt', out);
}
check();
