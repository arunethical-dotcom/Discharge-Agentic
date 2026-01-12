/**
 * StepGenerator.js
 * Generates a sequence of steps (tools) to fulfill the user's goal.
 */
import { callLLM } from '../llm/ollamaAdapter.js';
import ToolRegistry from './ToolRegistry.js';
import dotenv from 'dotenv';

dotenv.config();

class StepGenerator {
    constructor() {
        // No longer using GoogleGenerativeAI
    }


    /**
     * Generates a step plan.
     */
    async generatePlan(analysis, input) {
        const { documentType, userGoal } = analysis;
        const { message, file, personalization } = input;

        const toolDescriptions = ToolRegistry.getAllTools()
            .map(name => {
                const tool = ToolRegistry.getTool(name);
                return `- ${name}: ${tool.description}`;
            })
            .join('\n');

        const personalizationContext = personalization ? `\n\nUser Personalization Context:\n${personalization}\n\nIMPORTANT: Adapt your plan to match the user's reading level, language preference, and accessibility needs.` : '';

        const prompt = `You are a medical agent architect. Based on the analysis below, create a multi-step plan using THE MOST SPECIFIC tools available.
        
        Analysis:
        - Document Type: ${documentType}
        - User Goal: ${userGoal}${personalizationContext}
        
        Available Tools:
        ${toolDescriptions}
        
        Mandatory Rules:
        1. Return ONLY a JSON array of steps.
        2. DO NOT use 'chat' if a specific tool (ner, simplifier, citations, etc.) can handle part of the request.
        3. ALWAYS use 'pdfParser' first if a PDF is provided.
        4. ALWAYS use 'vision' first if an image is provided.
        5. If the request involves medications or diagnoses, you MUST use 'ner' to extract them before simplifying.
        6. If the request involves simplification or "plain English", you MUST use 'simplifier'.
        7. If the request involves citations or finding info, you MUST use 'citations'.
        8. ALWAYS conclude with 'safetyCheck' if you are providing medical information or instructions.
        
        Example Output for "Extract info from this discharge and find citations":
        [
          { "step": 1, "tool": "pdfParser", "description": "Extract text" },
          { "step": 2, "tool": "ner", "description": "Extract medical entities" },
          { "step": 3, "tool": "simplifier", "description": "Simplify content" },
          { "step": 4, "tool": "citations", "description": "Find reputable sources" },
          { "step": 5, "tool": "safetyCheck", "description": "Perform safety audit" }
        ]`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.1,
                jsonMode: true
            });
            let plan = JSON.parse(responseText);

            // Handle cases where LLM wraps the array in an object
            if (!Array.isArray(plan)) {
                console.log('[StepGenerator] LLM returned object instead of array, attempting to extract steps...');
                if (plan.steps && Array.isArray(plan.steps)) plan = plan.steps;
                else if (plan.plan && Array.isArray(plan.plan)) plan = plan.plan;
                else if (plan.tasks && Array.isArray(plan.tasks)) plan = plan.tasks;
                else throw new Error('Could not find array in LLM response');
            }

            console.log(`[StepGenerator] Generated ${plan.length} steps.`);
            return plan;
        } catch (e) {
            console.error('[StepGenerator] Error:', e.message);
            // Fallback plan
            return this.getFallbackPlan(analysis, file);
        }


    }

    getFallbackPlan(analysis, file) {
        const steps = [];
        if (file) {
            steps.push({
                step: 1,
                tool: file.mimetype.includes('pdf') ? 'pdfParser' : 'vision',
                description: 'Extract text'
            });
        }

        if (analysis.userGoal === 'summarize' && analysis.documentType === 'discharge') {
            steps.push({ step: steps.length + 1, tool: 'discharge', description: 'Summarize discharge' });
        } else {
            steps.push({ step: steps.length + 1, tool: 'chat', description: 'Address user request' });
        }

        return steps;
    }
}

export default new StepGenerator();
