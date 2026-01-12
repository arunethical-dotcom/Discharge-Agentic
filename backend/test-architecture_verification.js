// Test script to verify backend integration flow WITHOUT needing a running server
// This verifies that the logic in the controller calls the service correctly.

import { handleQuery } from './controllers/chatController.js';
import * as GeminiClient from './services/geminiClient.js';
import * as ExtractionService from './services/extractionService.js';

// Mock Extraction Service
ExtractionService.extractTextFromPdf = async (buffer) => {
    console.log('--- [MOCK] Extracting text from PDF ---');
    return "This is extracted text from a PDF.";
};

ExtractionService.isImage = (mime) => mime.startsWith('image/');
ExtractionService.isPdf = (mime) => mime === 'application/pdf';

// Mock Gemini Service
GeminiClient.generateResponse = async (params) => {
    console.log('--- [MOCK] Calling Gemini generateResponse ---');
    console.log('Prompt:', params.prompt);
    console.log('Has Image:', !!params.imageBuffer);
    console.log('MimeType:', params.mimeType);
    console.log('History Length:', params.history?.length);
    return "This is a mocked response from Gemini.";
};

// Mock Express Request/Response
const createMockRes = () => {
    const res = {};
    res.status = (code) => {
        console.log(`Response Status: ${code}`);
        return res;
    };
    res.json = (data) => {
        console.log('Response JSON:', JSON.stringify(data, null, 2));
        return res;
    };
    return res;
};

async function runTests() {
    console.log('\n=== TEST 1: Plain Text Query ===');
    await handleQuery({
        body: { message: 'Hello AI', history: '[]' },
        file: null
    }, createMockRes());

    console.log('\n=== TEST 2: Image Upload Query ===');
    await handleQuery({
        body: { message: 'Analyze this image', history: '[]' },
        file: {
            buffer: Buffer.from('fakeimage'),
            mimetype: 'image/png'
        }
    }, createMockRes());

    console.log('\n=== TEST 3: PDF Upload Query ===');
    await handleQuery({
        body: { message: 'Analyze this PDF', history: '[]' },
        file: {
            buffer: Buffer.from('fakepdf'),
            mimetype: 'application/pdf'
        }
    }, createMockRes());

    console.log('\n=== TEST 4: Invalid File Type ===');
    await handleQuery({
        body: { message: 'Analyze this doc', history: '[]' },
        file: {
            buffer: Buffer.from('fakedoc'),
            mimetype: 'application/msword'
        }
    }, createMockRes());
}

runTests().catch(console.error);
