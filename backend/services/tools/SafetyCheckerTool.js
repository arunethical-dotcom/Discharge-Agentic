/**
 * SafetyCheckerTool.js
 * Specialized tool for detecting red flags and safety violations in outputs.
 */
import BaseTool from './BaseTool.js';
import SafetyGate from '../SafetyGate.js';

class SafetyCheckerTool extends BaseTool {
    constructor() {
        super('SafetyCheckerTool', 'Detects red flags and ensures medical safety rules are followed.');
    }

    async execute(input, context) {
        const content = input.content || input.message || input.text;
        const originalRequest = input.originalRequest || context.message;

        try {
            const safety = await SafetyGate.verify(content, originalRequest);

            return this.formatOutput(safety.safe ? "Safety Check Passed" : "Safety Warning Detected", safety);
        } catch (error) {
            return await this.handleFailure(error, input);
        }
    }
}

export default new SafetyCheckerTool();
