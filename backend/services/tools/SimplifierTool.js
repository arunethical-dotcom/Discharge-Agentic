/**
 * SimplifierTool.js
 * Rewrites complex medical text to a 6th-8th grade reading level.
 */
import BaseTool from './BaseTool.js';
import { generateSimplifiedDischarge } from '../geminiClient.js';

class SimplifierTool extends BaseTool {
    constructor() {
        super('SimplifierTool', 'Rewrites complex discharge notes into patient-friendly language.');
    }

    async execute(input, context) {
        const text = input.text || input.message;
        const userProfile = context?.userProfile;

        try {
            const result = await generateSimplifiedDischarge(text, userProfile);
            const parsed = JSON.parse(result);

            return this.formatOutput(parsed.summary, { fullSummary: parsed });
        } catch (error) {
            return await this.handleFailure(error, input);
        }
    }
}

export default new SimplifierTool();
