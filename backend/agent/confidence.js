/**
 * confidence.js
 * Evaluates the confidence of a final answer.
 */

import { callLLM } from '../llm/ollamaAdapter.js';

const SYSTEM_PROMPT = `You are a Confidence Evaluator.
Rate your confidence in the provided answer between 0.0 and 1.0.
Consider:
- Is the answer grounded in the conversation?
- Is it vague or specific?
- Does it likely hallucinate?

OUTPUT JSON:
{
  "score": 0.0 to 1.0,
  "reason": "Why this score?"
}`;

export const Confidence = {
    async evaluate(answer, context) {
        const prompt = `CONTEXT: ${context}
ANSWER: ${answer}

Evaluate confidence.`;

        try {
            const response = await callLLM(prompt, {
                systemPrompt: SYSTEM_PROMPT,
                jsonMode: true,
                temperature: 0.0
            });
            return JSON.parse(response);
        } catch (error) {
            return { score: 0.5, reason: "Evaluation failed." };
        }
    }
};
