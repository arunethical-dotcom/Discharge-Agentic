/**
 * ExplanationEngine.js
 * Generates plain-language explanations for agent decisions and traces.
 */
import { GoogleGenerativeAI } from '@google/generative-ai';

class ExplanationEngine {
    constructor() {
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    }

    /**
     * Explains a specific decision or recommendation
     */
    async explainDecision(decision, context) {
        console.log(`[ExplanationEngine] Generating explanation for: ${decision}`);

        const prompt = `Identify the medical or safety reason for this decision based on the context.
        Decision: "${decision}"
        Context: "${context}"
        
        Explain "Why" this is important in simple, non-technical language (Grade 6-8).
        Start with "This is important because..." or "We recommend this because..."`;

        try {
            const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const result = await model.generateContent(prompt);
            return result.response.text().trim();
        } catch (error) {
            console.error('[ExplanationEngine] Failed to explain:', error.message);
            return "This is a standard safety recommendation.";
        }
    }

    /**
     * Converts a technical tool trace into a user-friendly narrative
     */
    generateTraceSummary(trace) {
        if (!trace || trace.length === 0) return "No actions recorded.";

        const summary = trace.map(step => {
            const readableTool = this.formatToolName(step.tool);
            return `- ${readableTool}: ${step.status === 'success' ? 'Completed' : 'Attempted'}`;
        }).join('\n');

        return `Steps taken to generate this plan:\n${summary}`;
    }

    formatToolName(toolName) {
        const names = {
            'pdfParser': 'Read medical document',
            'medicalNER': 'Identified medical terms',
            'simplifier': 'Simplified instructions',
            'citations': 'Verified medical facts',
            'safetyCheck': 'Performed safety review'
        };
        return names[toolName] || toolName;
    }
}

export default new ExplanationEngine();
