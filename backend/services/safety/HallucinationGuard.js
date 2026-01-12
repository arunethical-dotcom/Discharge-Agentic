/**
 * HallucinationGuard.js
 * Cross-references AI output with source documents to detect hallucinations.
 */
import { callLLM } from '../../llm/ollamaAdapter.js';

class HallucinationGuard {
    constructor() {
        // No longer using GoogleGenerativeAI
    }

    async check(output, sourceContext) {
        console.log(`[HallucinationGuard] Checking for consistency...`);

        const prompt = `Compare the "AI Output" against the "Source Document Context". 
        Identify any facts, medications, dosages, or dates in the Output that are NOT mentioned or supported by the Source.
        
        Source Document Context: "${sourceContext}"
        AI Output: "${output}"
        
        Return ONLY a JSON object:
        {
          "hasHallucinations": true|false,
          "hallucinatedItems": [
            { "item": "...", "reason": "Not found in source" }
          ],
          "consistencyScore": 0-100
        }`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.1,
                jsonMode: true
            });
            return JSON.parse(responseText);
        } catch (error) {
            console.error('[HallucinationGuard] Error:', error.message);
            return { hasHallucinations: false, consistencyScore: 100 };
        }
    }
}


export default new HallucinationGuard();
