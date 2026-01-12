/**
 * DecisionPlanner.js
 * Analyzes input to determine the nature of the request and the user's intent.
 */
import { callLLM } from '../llm/ollamaAdapter.js';
import dotenv from 'dotenv';

dotenv.config();

class DecisionPlanner {
    constructor() {
        // No longer using GoogleGenerativeAI
    }


    /**
     * Identifies the document type and user goal.
     */
    async analyze(input) {
        const { message, file, personalization } = input;

        const personalizationContext = personalization ? `\n\nUser Personalization Context:\n${personalization}` : '';

        const prompt = `You are a medical agent decision analyst. Analyze the following user input and document metadata.
        
        Input Message: "${message}"
        Document Provided: ${file ? `Yes, Type: ${file.mimetype}` : 'No'}${personalizationContext}
        
        Determine:
        1. Document Type: (medical, discharge, prescription, unknown)
        2. User Goal: (understand, summarize, plan, reminders, safety)
        3. Priority: (low, medium, high, urgent)
        4. Safety Concern: (none, moderate, critical)
        
        Return ONLY a JSON object.
        
        Example Output:
        {
          "documentType": "discharge",
          "userGoal": "summarize",
          "priority": "medium",
          "safetyConcern": "none"
        }`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.1,
                jsonMode: true
            });
            let decision = JSON.parse(responseText);

            // Handle non-object responses
            if (typeof decision !== 'object' || decision === null) {
                console.warn('[DecisionPlanner] LLM returned non-object response, using fallback.');
                decision = { documentType: 'unknown', userGoal: 'understand' };
            }

            // Handle wrapping SAFELY
            if (decision.decision && typeof decision.decision === 'object') {
                console.log('[DecisionPlanner] Extracting "decision" object');
                decision = decision.decision;
            } else if (decision.analysis && typeof decision.analysis === 'object') {
                console.log('[DecisionPlanner] Extracting "analysis" object');
                decision = decision.analysis;
            }

            // Ensure required fields
            decision.documentType = decision.documentType || 'unknown';
            decision.userGoal = decision.userGoal || 'understand';

            console.log(`[DecisionPlanner] Analyzed: ${decision.documentType} / ${decision.userGoal}`);
            return decision;
        } catch (e) {

            console.error('[DecisionPlanner] Error:', e.message);
            // Fallback decision
            return {
                documentType: file ? (file.mimetype.includes('pdf') ? 'discharge' : 'medical') : 'unknown',
                userGoal: 'understand',
                priority: 'medium',
                safetyConcern: 'none',
                isFallback: true
            };
        }

    }
}

export default new DecisionPlanner();
