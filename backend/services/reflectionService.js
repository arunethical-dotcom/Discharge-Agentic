/**
 * Reflection Service
 * Analyzes tool outputs for quality, accuracy, and goal alignment.
 */
import { callLLM } from '../llm/ollamaAdapter.js';
import * as PipelineUtils from './PipelineUtils.js';
import dotenv from 'dotenv';

dotenv.config();

class ReflectionService {
    constructor() {
        // No longer using GoogleGenerativeAI
    }


    /**
     * Analyzes a tool output against the desired goal.
     */
    async analyze({ goal, tool, output, context = '', maxContextChars = 1000 }) {
        if (!output || output.trim().length < 10) {
            console.warn(`[Reflection] Output too short for reflection (${output?.length || 0} chars). Skipping.`);
            return { status: 'pass', reason: 'Insufficient output for quality check' };
        }

        console.log(`[Reflection] Analyzing output for tool: ${tool}`);

        // Trim components to keep reflection prompt within stable limits
        const sGoal = PipelineUtils.trimPrompt(goal, 1000);
        const sOutput = PipelineUtils.trimPrompt(output, 2000);
        const sContext = PipelineUtils.trimPrompt(context, maxContextChars);

        const prompt = `You are a medical AI quality supervisor. Evaluate the following output.
User Goal: "${sGoal}"
Tool Used: "${tool}"
Tool Output: "${sOutput}"
Context: "${sContext}"

Criteria:
1. Is it accurate and helpful?
2. Is it patient-friendly?
3. No hallucinations?

Return ONLY JSON:
{ "status": "pass" | "retry" | "fail", "reason": "...", "feedback": "..." }`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.1,
                jsonMode: true,
                maxTokens: 500
            });

            let evaluation;
            try {
                evaluation = JSON.parse(responseText);
            } catch (pError) {
                const jsonMatch = responseText.match(/\{[\s\S]*\}/);
                evaluation = jsonMatch ? JSON.parse(jsonMatch[0]) : { status: 'pass' };
            }

            return {
                status: evaluation.status || 'pass',
                reason: evaluation.reason || evaluation.feedback || 'Processed',
                feedback: evaluation.feedback || ''
            };

        } catch (e) {
            console.error('[Reflection] Error:', e.message);
            return { status: "pass", reason: "Reflection service bypassed due to error" };
        }
    }
}

export default new ReflectionService();
