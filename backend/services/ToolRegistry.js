/**
 * ToolRegistry.js
 * Central registry for all autonomous agent tools.
 */
import PDFParserTool from './tools/PDFParserTool.js';
import OCRTool from './tools/OCRTool.js';
import MedicalNERTool from './tools/MedicalNERTool.js';
import SimplifierTool from './tools/SimplifierTool.js';
import ReadabilityScorerTool from './tools/ReadabilityScorerTool.js';
import ActionPlanGeneratorTool from './tools/ActionPlanGeneratorTool.js';
import ReminderSchedulerTool from './tools/ReminderSchedulerTool.js';
import SafetyCheckerTool from './tools/SafetyCheckerTool.js';
import CitationRetrieverTool from './tools/CitationRetrieverTool.js';
import LLMTool from './tools/LLMTool.js';

const tools = {
    pdfParser: PDFParserTool,
    vision: OCRTool,
    ocr: OCRTool,
    ner: MedicalNERTool,
    medicalNer: MedicalNERTool,
    simplifier: SimplifierTool,
    discharge: SimplifierTool,
    readability: ReadabilityScorerTool,
    actionPlan: ActionPlanGeneratorTool,
    reminders: ReminderSchedulerTool,
    safetyCheck: SafetyCheckerTool,
    citations: CitationRetrieverTool,
    chat: LLMTool,
    llm: LLMTool
};

class ToolRegistry {
    getTool(name) {
        const tool = tools[name];
        if (!tool) {
            console.warn(`[ToolRegistry] Tool not found: ${name}. Falling back to LLMTool.`);
            return tools.llm;
        }
        return tool;
    }

    getAllTools() {
        return Object.keys(tools);
    }
}

export default new ToolRegistry();
