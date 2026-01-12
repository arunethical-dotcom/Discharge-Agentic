/**
 * ReadabilityScorerTool.js
 * Validates the reading level of a text.
 */
import BaseTool from './BaseTool.js';
import { callLLM } from '../../llm/ollamaAdapter.js';

class ReadabilityScorerTool extends BaseTool {
    constructor() {
        super('ReadabilityScorerTool', 'Evaluates the grade level and complexity of patient instructions.');
    }

    async execute(input, context) {
        const text = input.text || input.content || input.message;

        const prompt = `Evaluate the readability of the following text for a patient.
        Estimate the US Grade Level (e.g., 6.5, 8.0, 12.0).
        Identify 3 complex medical terms that could be simplified.
        
        Return ONLY a JSON object:
        {
          "gradeLevel": "...",
          "scoreStatus": "pass|fail",
          "complexTerms": ["...", "...", "..."],
          "recommendation": "..."
        }
        
        Text: "${text}"`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.1,
                jsonMode: true
            });
            let evaluation = JSON.parse(responseText);

            // Handle non-object responses
            if (typeof evaluation !== 'object' || evaluation === null) {
                console.warn('[ReadabilityScorer] LLM returned non-object response, using fallback.');
                evaluation = { gradeLevel: 'N/A', scoreStatus: 'unknown' };
            }

            // Handle wrapping SAFELY
            if (evaluation.evaluation && typeof evaluation.evaluation === 'object') {
                console.log('[ReadabilityScorer] Extracting "evaluation" object');
                evaluation = evaluation.evaluation;
            } else if (evaluation.data && typeof evaluation.data === 'object') {
                console.log('[ReadabilityScorer] Extracting "data" object');
                evaluation = evaluation.data;
            }

            evaluation.gradeLevel = evaluation.gradeLevel || "N/A";
            evaluation.scoreStatus = evaluation.scoreStatus || "unknown";



            return this.formatOutput(`Readability Grade: ${evaluation.gradeLevel} (${evaluation.scoreStatus})`, evaluation);
        } catch (error) {
            return await this.handleFailure(error, input);
        }
    }
}


export default new ReadabilityScorerTool();
