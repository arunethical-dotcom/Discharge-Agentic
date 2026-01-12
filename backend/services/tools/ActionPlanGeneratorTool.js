/**
 * ActionPlanGeneratorTool.js
 * Builds daily patient care plans from discharge data.
 */
import BaseTool from './BaseTool.js';
import { callLLM } from '../../llm/ollamaAdapter.js';

class ActionPlanGeneratorTool extends BaseTool {
    constructor() {
        super('ActionPlanGeneratorTool', 'Creates a daily action plan for the patient.');
    }

    async execute(input, context) {
        const sourceData = input.text || input.message;


        const prompt = `Based on the following discharge notes, create a day-by-day action plan for the first 3 days post-discharge.
        Include morning, afternoon, and evening tasks.
        Focus on medications, activity levels, and symptom monitoring.
        
        Return ONLY a JSON array.
        
        Example:
        [
          { "day": 1, "tasks": { "morning": "...", "afternoon": "...", "evening": "..." } }
        ]
        
        Notes: ${sourceData}`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.3,
                jsonMode: true
            });
            let plan = JSON.parse(responseText);

            // Handle cases where LLM wraps the array in an object
            if (!Array.isArray(plan)) {
                console.log('[ActionPlan] LLM returned object instead of array, attempting to extract plan...');
                if (plan.plan && Array.isArray(plan.plan)) plan = plan.plan;
                else if (plan.steps && Array.isArray(plan.steps)) plan = plan.steps;
                else if (plan.tasks && Array.isArray(plan.tasks)) plan = plan.tasks;
                else throw new Error('Could not find array in LLM response');
            }

            return this.formatOutput("Daily Action Plan Generated", { plan });
        } catch (error) {
            return await this.handleFailure(error, input);
        }


    }
}

export default new ActionPlanGeneratorTool();
