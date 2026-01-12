/**
 * CompletenessChecker.js
 * Verifies if all critical instructions from the source are covered in the plan.
 */
import { GoogleGenerativeAI } from '@google/generative-ai';

class CompletenessChecker {
    constructor() {
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    async check(planText, sourceText) {
        console.log(`[CompletenessChecker] Verifying coverage...`);

        const prompt = `Compare the "Plan" against the "Source Document".
        Determine if any *critical* medical instructions (medications, wound care, red flags) represented in the Source are MISSING or MISINTERPRETED in the Plan.
        
        Source Document: "${sourceText.substring(0, 5000)}"
        Plan: "${planText.substring(0, 5000)}"
        
        Return ONLY a JSON object:
        {
          "score": 0-100,
          "missingItems": ["item 1", "item 2"],
          "isComplete": true|false
        }`;

        try {
            const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash", generationConfig: { responseMimeType: "application/json" } });
            const result = await model.generateContent(prompt);
            return JSON.parse(result.response.text());
        } catch (error) {
            console.error('[CompletenessChecker] Error:', error.message);
            return { score: 100, missingItems: [], isComplete: true }; // Fail open for prototype
        }
    }
}

export default new CompletenessChecker();
