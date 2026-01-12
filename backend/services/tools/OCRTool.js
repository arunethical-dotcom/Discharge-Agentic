/**
 * OCRTool.js
 * Extracts text from images using Tesseract OCR.
 */
import BaseTool from './BaseTool.js';
import { extractTextFromImage } from '../extractionService.js';

class OCRTool extends BaseTool {
    constructor() {
        super('OCRTool', 'Extracts text from images using OCR.');
    }

    async execute(input, context) {
        if (!input.file || !input.file.mimetype.startsWith('image/')) {
            throw new Error('OCRTool requires an image file input.');
        }

        try {
            console.log(`[OCRTool] Starting OCR on ${input.file.originalname}`);
            const text = await extractTextFromImage(input.file.buffer);

            return this.formatOutput(text, {
                charCount: text.length,
                fileName: input.file.originalname
            });
        } catch (error) {
            return await this.handleFailure(error, input);
        }
    }

    async handleFailure(error, input) {
        console.warn(`[OCRTool] OCR failed: ${error.message}`);
        // Fallback: If OCR fails, we might still want to try Gemini Vision directly in LLMTool
        return this.formatOutput(`[Error: OCR failed. ${error.message}]`, { error: true });
    }
}

export default new OCRTool();
