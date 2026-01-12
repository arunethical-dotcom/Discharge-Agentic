import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

async function listModels() {
    let output = '--- FETCHING AVAILABLE MODELS ---\n';
    if (!process.env.GEMINI_API_KEY) {
        output += 'Missing GEMINI_API_KEY\n';
        fs.writeFileSync('models_report.txt', output);
        return;
    }

    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const modelsToTest = [
            'gemini-1.5-flash',
            'gemini-1.5-flash-8b',
            'gemini-1.5-pro',
            'gemini-2.0-flash-exp',
            'gemini-pro'
        ];

        for (const m of modelsToTest) {
            try {
                const model = genAI.getGenerativeModel({ model: m });
                const result = await model.generateContent('Say ok');
                await result.response.text();
                output += `✅ ${m}: AVAILABLE\n`;
            } catch (e) {
                output += `❌ ${m}: ${e.message}\n`;
            }
        }
    } catch (err) {
        output += `List models failed: ${err.message}\n`;
    }
    fs.writeFileSync('models_report.txt', output);
}

listModels();
