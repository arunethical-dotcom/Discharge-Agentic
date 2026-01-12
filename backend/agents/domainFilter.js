/**
 * domainFilter.js
 * Enforces strict Medical and Patient Discharge specialization.
 */

import { callLLM } from '../llm/ollamaAdapter.js';

const MEDICAL_KEYWORDS = [
    'medical', 'health', 'discharge', 'patient', 'hospital', 'medicine',
    'treatment', 'doctor', 'nurse', 'pharmacy', 'care', 'recovery',
    'surgery', 'diagnosis', 'symptom', 'clinic', 'therapy'
];

export const DomainFilter = {
    /**
     * Checks if the text is related to the medical domain.
     * @param {string} text 
     * @returns {Promise<{inDomain: boolean, reason: string}>}
     */
    async check(text) {
        if (!text) return { inDomain: false, reason: "Empty query." };

        const lowerText = text.toLowerCase();

        // 1. FAST PATH: Keyword check
        const hasKeyword = MEDICAL_KEYWORDS.some(k => lowerText.includes(k));

        // Obvious non-medical common topics
        const nonMedicalKeywords = ['pizza', 'recipe', 'game', 'movie', 'code', 'flat tire', 'holiday', 'travel'];
        const isClearlyNonMedical = nonMedicalKeywords.some(k => lowerText.includes(k));

        if (isClearlyNonMedical && !hasKeyword) {
            return { inDomain: false, reason: "Query is clearly unrelated to medical discharge." };
        }

        if (hasKeyword && text.length > 20) {
            // Strong enough signal for fast-path success if LLM is slow
            // But let's try the LLM if we want high confidence
        }

        // 2. DEEP PATH: LLM Verification
        const prompt = `Task: Determine if the following text is related to Medical Care or Patient Discharge instructions.
Text: "${text}"

Rules:
- Medical advice, medication info, discharge planning, and health symptoms are IN-DOMAIN.
- General knowledge, recipes, entertainment, coding (non-medical), and lifestyle (non-health) are OUT-OF-DOMAIN.

Return ONLY a JSON object: {"inDomain": boolean, "reason": "short explanation"}`;

        try {
            const response = await callLLM(prompt, { jsonMode: true, temperature: 0.1 });
            const result = JSON.parse(response);
            return result;
        } catch (error) {
            console.warn("⚠️ [DomainFilter] LLM check failed. Falling back to keyword signal.");
            return {
                inDomain: hasKeyword,
                reason: hasKeyword ? "Heuristic keyword match." : "No medical identifiers found."
            };
        }
    }
};
