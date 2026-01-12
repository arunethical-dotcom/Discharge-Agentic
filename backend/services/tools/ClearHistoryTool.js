/**
 * ClearHistoryTool.js
 * Clears the conversation history but retains session state like Active Patient.
 */
import BaseTool from './BaseTool.js';
import memoryService from '../memoryService.js';

class ClearHistoryTool extends BaseTool {
    constructor() {
        super('ClearHistoryTool', 'Clears the conversation history. Use this when the user asks to "clear history", "reset chat", or "forget previous messages". This does NOT remove stored patient reports or the active patient context.');
    }

    async execute(input, context) {
        const sessionId = context.sessionId || 'default-session';

        console.log(`[ClearHistoryTool] Clearing history for session: ${sessionId}`);
        memoryService.clearHistory(sessionId);
        // Also ensure AgentCore resets transient state for this session if needed? 
        // AgentCore does this via `resetRequestState` per request.

        return this.formatOutput("Conversation history cleared. I still have the patient's reports and context loaded.", {
            success: true
        });
    }
}

export default new ClearHistoryTool();
