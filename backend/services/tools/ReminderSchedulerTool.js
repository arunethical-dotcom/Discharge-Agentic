/**
 * ReminderSchedulerTool.js
 * Generates follow-up appointment and medication reminders.
 */
import BaseTool from './BaseTool.js';
import { callLLM } from '../../llm/ollamaAdapter.js';

class ReminderSchedulerTool extends BaseTool {
    constructor() {
        super('ReminderSchedulerTool', 'Generates structured reminders for medication and follow-ups.');
    }

    async execute(input, context) {
        const sourceData = input.text || input.message;

        const prompt = `Identify all follow-up appointments and medication schedules that require reminders.
        
        Return ONLY a JSON object:
        {
          "reminders": [
            { "type": "medication|appointment|task", "title": "...", "due_in": "e.g. 7 days", "frequency": "..." }
          ]
        }
        
        Source: ${sourceData}`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.1,
                jsonMode: true
            });
            let data;
            try {
                data = JSON.parse(responseText);
            } catch (parseError) {
                console.warn('[ReminderScheduler] LLM returned non-JSON string, using fallback.', parseError);
                data = { reminders: [] }; // Fallback if responseText is not valid JSON
            }

            // Handle non-object responses (e.g., LLM returned "null", "true", 123, or a simple string)
            if (typeof data !== 'object' || data === null) {
                console.warn('[ReminderScheduler] LLM returned non-object response, using fallback.');
                data = { reminders: [] };
            }

            // Handle cases where LLM wraps the object SAFELY
            if (data.data && typeof data.data === 'object') { // Ensure data.data is an object before accessing its properties
                console.log('[ReminderScheduler] Extracting "data" object');
                data = data.data;
            }

            // Ensure reminders array exists
            if (!data.reminders || !Array.isArray(data.reminders)) {
                data.reminders = [];
            }

            return this.formatOutput(`Identified ${data.reminders.length} reminders.`, data);


        } catch (error) {
            return await this.handleFailure(error, input);
        }

    }
}


export default new ReminderSchedulerTool();
