/**
 * PDFParserTool.js
 * Extracts text from PDF documents.
 */
import BaseTool from './BaseTool.js';
import { extractTextFromPdf } from '../extractionService.js';

class PDFParserTool extends BaseTool {
    constructor() {
        super('PDFParserTool', 'Extracts raw text from PDF documents.');
    }

    async execute(input, context) {
        if (!input.file || input.file.mimetype !== 'application/pdf') {
            throw new Error('PDFParserTool requires a PDF file input.');
        }

        try {
            console.log(`[PDFParserTool] Extracting from ${input.file.originalname}`);
            const text = await extractTextFromPdf(input.file.buffer);

            return this.formatOutput(text, {
                charCount: text.length,
                fileName: input.file.originalname
            });
        } catch (error) {
            return await this.handleFailure(error, input);
        }
    }

    async handleFailure(error, input) {
        console.warn(`[PDFParserTool] Extraction failed: ${error.message}`);
        return this.formatOutput(`[Error: Could not extract text from PDF. ${error.message}]`, { error: true });
    }
}

export default new PDFParserTool();
