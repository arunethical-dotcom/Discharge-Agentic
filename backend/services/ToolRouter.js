/**
 * ToolRouter.js
 * Executes a sequence of tools, passing data between them and handling errors.
 */
import ToolRegistry from './ToolRegistry.js';

class ToolRouter {
    /**
     * Executes a plan (array of steps).
     * @param {Array} plan - The plan from AgentBrain.
     * @param {Object} context - Initial session context (message, file, history).
     */
    async route(plan, context) {
        console.log(`\n🚀 [ToolRouter] Starting execution of ${plan.length} steps...`);

        const trace = [];
        let currentInput = { ...context };
        let finalOutput = null;

        for (const step of plan) {
            console.log(`\n[ToolRouter] Step ${step.step}: ${step.tool}`);

            const tool = ToolRegistry.getTool(step.tool);
            const stepStartTime = Date.now();

            try {
                // Execute tool
                const result = await tool.execute(currentInput, context);

                // Record trace
                trace.push({
                    step: step.step,
                    tool: step.tool,
                    status: 'success',
                    output: result,
                    duration: Date.now() - stepStartTime
                });

                // Update currentInput for next step
                // Tools can pass text or structured data
                currentInput.text = result.content;
                currentInput.message = result.content; // Some tools use 'message'

                // If the tool produced specific metadata, merge it into input for next tool
                if (result.metadata) {
                    currentInput = { ...currentInput, ...result.metadata };
                }

                finalOutput = result;

            } catch (error) {
                console.error(`❌ [ToolRouter] Step ${step.step} (${step.tool}) failed:`, error.message);

                trace.push({
                    step: step.step,
                    tool: step.tool,
                    status: 'failed',
                    error: error.message,
                    duration: Date.now() - stepStartTime
                });

                // Recovery logic: fallback to general LLM if a specialized tool fails
                if (step.tool !== 'chat' && step.tool !== 'llm') {
                    console.log(`🔄 [ToolRouter] Attempting recovery with LLMTool...`);
                    const fallbackTool = ToolRegistry.getTool('llm');
                    try {
                        const recoveryResult = await fallbackTool.execute({
                            message: `The specialized tool '${step.tool}' failed with error: ${error.message}. Please attempt to fulfill the goal: ${step.description}`,
                            history: context.history
                        }, context);

                        trace.push({ step: step.step, tool: 'recovery-llm', status: 'success', output: recoveryResult });
                        currentInput.text = recoveryResult.content;
                        finalOutput = recoveryResult;
                        continue;
                    } catch (recoveryError) {
                        console.error(`🛑 [ToolRouter] Recovery also failed.`);
                    }
                }

                // If no recovery possible, we might stop or continue depending on the step criticality
                // For now, we continue if possible
            }
        }

        return {
            finalOutput,
            trace,
            success: trace.every(t => t.status === 'success' || t.tool === 'recovery-llm')
        };
    }
}

export default new ToolRouter();
