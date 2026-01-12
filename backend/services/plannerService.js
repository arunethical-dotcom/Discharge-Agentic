/**
 * Planner Service
 * Uses Gemini to decompose user goals into sequential steps.
 */
import { callLLM } from '../llm/ollamaAdapter.js';
import { tools } from './tools.js';
import dotenv from 'dotenv';

dotenv.config();

class PlannerService {
    constructor() {
        // No longer using GoogleGenerativeAI
    }


    /**
     * Generates a structured plan for a user goal.
     */
    async generatePlan({ message, file, mode, isHighLoad = false }) {
        console.log(`[Planner] Generating plan for goal: "${message.substring(0, 50)}..." (HighLoad: ${isHighLoad})`);

        const toolDescriptions = Object.values(tools)
            .map(t => `- ${t.name}: ${t.description}`)
            .join('\n');

        const prompt = `You are a medical agent planner. Your goal is to break down a user's request into a sequence of steps.
Available Tools:
${toolDescriptions}

Rules:
1. Return ONLY a JSON array of steps.
2. Each step must have: "step" (number), "tool" (name of tool), and "description" (what to do).
3. If a file is provided (${file ? 'Yes: ' + file.mimetype : 'No'}), ensure the first steps handle the file (e.g., pdfParser or vision).
4. For general questions, use the 'chat' tool.
5. ${isHighLoad ? 'SYSTEM IS UNDER HEAVY LOAD. KEEP PLAN TO MAX 2 STEPS. NO COMPLEXITY.' : 'Keep plans short (1-3 steps).'}

Request: "${message}"
Mode: ${mode}
Has File: ${!!file}

Example Output:
[
  { "step": 1, "tool": "pdfParser", "description": "Extract text from the uploaded PDF" },
  { "step": 2, "tool": "chat", "description": "Analyze the extracted text to answer the user's specific question" }
]`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.1,
                jsonMode: true
            });
            let plan = JSON.parse(responseText);

            // Handle cases where LLM wraps the array in an object
            if (!Array.isArray(plan)) {
                console.log('[Planner] LLM returned object instead of array, attempting to extract steps...');
                if (plan.steps && Array.isArray(plan.steps)) plan = plan.steps;
                else if (plan.plan && Array.isArray(plan.plan)) plan = plan.plan;
                else if (plan.tasks && Array.isArray(plan.tasks)) plan = plan.tasks;
                else throw new Error('Could not find array in LLM response');
            }

            console.log(`[Planner] Generated ${plan.length} steps.`);
            return plan;
        } catch (e) {
            console.error('[Planner] Error generating plan:', e.message);
            // Fallback: Default deterministic plan based on file presence
            return this.getFallbackPlan({ file, mode });
        }


    }

    getFallbackPlan({ file, mode }) {
        if (mode === 'discharge') return [{ step: 1, tool: 'discharge', description: 'Simplify discharge notes' }];

        if (file) {
            const tool = file.mimetype.includes('pdf') ? 'pdfParser' : 'vision';
            return [
                { step: 1, tool: tool, description: `Process uploaded ${file.mimetype}` },
                { step: 2, tool: 'chat', description: 'Answer user question' }
            ];
        }

        return [{ step: 1, tool: 'chat', description: 'General chat' }];
    }
}

export default new PlannerService();
