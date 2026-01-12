import { createRequire } from 'module';
const require = createRequire(import.meta.url);
let pdfParse = require('pdf-parse');
if (typeof pdfParse !== 'function') {
    if (pdfParse.default) pdfParse = pdfParse.default;
    else if (pdfParse.PDFParse) pdfParse = pdfParse.PDFParse;
}
import Tesseract from 'tesseract.js';

/**
 * Extract text from PDF buffer.
 * Note: Images are NOT processed here - they are sent directly to Gemini Vision API.
 * @param {Buffer} buffer - The PDF file buffer.
 * @returns {Promise<string>} - The extracted text.
 */
export async function extractTextFromPdf(buffer) {
    try {
        console.log('Extracting text from PDF...');
        const data = await pdfParse(buffer);
        const text = data.text.trim();

        if (!text || text.length === 0) {
            throw new Error('PDF appears to be empty or contains no extractable text.');
        }

        return text;
    } catch (error) {
        console.error('PDF parsing error:', error);
        throw new Error('PDF parsing failed: ' + error.message);
    }
}

/**
 * Extract text from Image buffer using Tesseract OCR.
 * @param {Buffer} buffer - The image file buffer.
 * @returns {Promise<string>} - The extracted text.
 */
export async function extractTextFromImage(buffer) {
    try {
        console.log('[Extraction] Starting OCR on image buffer...');
        const { data: { text } } = await Tesseract.recognize(buffer, 'eng');
        const extracted = text.trim();

        console.log(`[Extraction] OCR Complete. Extracted ${extracted.length} characters.`);
        return extracted;
    } catch (error) {
        console.error('[Extraction] OCR Error:', error.message);
        throw new Error('Image OCR failed: ' + error.message);
    }
}

/**
 * Check if a MIME type is an image.
 * @param {string} mimeType - The MIME type to check.
 * @returns {boolean} - True if the file is an image.
 */
export function isImage(mimeType) {
    return mimeType.startsWith('image/');
}

/**
 * Check if a MIME type is a PDF.
 * @param {string} mimeType - The MIME type to check.
 * @returns {boolean} - True if the file is a PDF.
 */
export function isPdf(mimeType) {
    return mimeType === 'application/pdf';
}
