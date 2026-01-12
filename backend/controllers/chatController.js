/**
 * Chat Controller
 * Handles chat interactions, file uploads, and unified query endpoint.
 */
import agentCore from '../services/AgentCore.js';
import { isImage, isPdf } from '../services/extractionService.js';
import fs from 'fs';
import path from 'path';

// Error logging helper
function logErrorToFile(error) {
    try {
        const logPath = path.join(process.cwd(), 'server_errors.log');
        const timestamp = new Date().toISOString();
        const logMessage = `\n[${timestamp}] ERROR: ${error.message}\nSTACK: ${error.stack}\n---\n`;
        fs.appendFileSync(logPath, logMessage);
    } catch (e) {
        console.error('Failed to write to error log:', e);
    }
}

// --- Helper Functions ---

/**
 * Validates request body/file presence
 */
function validateRequest(file, message) {
    if (!file && (!message || !message.trim())) {
        throw new Error('Either a file or a message must be provided');
    }
}

/**
 * Validates file type compatibility
 */
function validateFileType(mimetype) {
    if (!isImage(mimetype) && !isPdf(mimetype)) {
        throw new Error('Invalid file type. Only Images (PNG, JPEG) and PDFs are supported.');
    }
}

/**
 * Safely parses history JSON
 */
function parseHistory(historyStr) {
    try {
        return historyStr ? JSON.parse(historyStr) : [];
    } catch (e) {
        console.warn('Failed to parse history:', e.message);
        return [];
    }
}

/**
 * Handle Chat Interaction (text-only, no files) - Legacy/Simpler endpoint
 * POST /api/chat
 */
export const handleChat = async (req, res) => {
    try {
        const { history = [], prompt, context = '', debug = false } = req.body;

        if (!prompt && !context) {
            return res.status(400).json({ error: 'Missing required field: prompt or context must be provided' });
        }

        const effectivePrompt = context ? `[CONTEXT]\n${context}\n\n[USER]\n${prompt}` : prompt;

        const response = await agentCore.run({
            message: prompt,
            history: history,
            mode: 'chat',
            debug: debug === 'true' || debug === true
        });

        res.json({
            role: 'assistant',
            content: response.content,
            metadata: response.metadata
        });

    } catch (error) {
        console.error('Chat Error:', error);
        logErrorToFile(error);
        res.status(500).json({
            error: 'Failed to generate response',
            details: error.message
        });
    }
};

/**
 * Unified Query Endpoint - Handles file + message together
 * POST /api/query
 */
export const handleQuery = async (req, res) => {
    try {
        const file = req.file;
        // FormData fields come through req.body, but multer might not parse them if bodyParser runs first
        // Try both req.body and req.body.message
        const message = (req.body && req.body.message) || (req.body && req.body.prompt) || '';
        const history = parseHistory((req.body && req.body.history) || '');
        const debug = (req.body && req.body.debug) || false;

        console.log('📥 Query request received:', {
            hasFile: !!file,
            fileType: file?.mimetype,
            messageLength: message?.length || 0,
            historyLength: history?.length || 0,
            debug: debug
        });

        // 1. Validation
        try {
            validateRequest(file, message);
            if (file) validateFileType(file.mimetype);
        } catch (validationError) {
            console.error('❌ Validation error:', validationError.message);
            return res.status(400).json({ error: validationError.message });
        }

        // 2. Processing via AgentCore
        const result = await agentCore.run({
            message: message,
            file: file,
            history: history,
            debug: debug === 'true' || debug === true
        });

        // 3. Response
        res.json({
            role: 'assistant',
            content: result.content,
            timestamp: new Date().toISOString(),
            metadata: result.metadata
        });

    } catch (error) {
        console.error('❌ Query Error:', error);
        logErrorToFile(error);

        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);

        // Provide more helpful error messages
        let errorMessage = error.message || 'Unknown error occurred';
        let statusCode = 500;

        // Check for specific error types
        if (error.message?.includes('LLM service failure') || error.message?.includes('Ollama')) {
            errorMessage = 'Local LLM Service (Ollama) is not responding. Please ensure Ollama is running.';
            statusCode = 503;
        } else if (error.message?.includes('STRICT POLICY VIOLATION')) {
            errorMessage = 'Security Violation: Attempted to call a cloud model in local-only mode.';
            statusCode = 403;
        } else if (error.message?.includes('PDF parsing failed')) {
            errorMessage = 'Failed to read the PDF file. It might be corrupted or password protected.';
            statusCode = 400;
        }


        res.status(statusCode).json({
            error: 'Failed to generate response',
            details: errorMessage,
            // Include full error in development
            fullError: error.message,
            stack: process.env.NODE_ENV !== 'production' ? error.stack : undefined
        });
    }
};

/**
 * Handle File Upload (Legacy)
 * POST /api/upload
 */
export const handleUpload = async (req, res) => {
    try {
        if (!req.file) throw new Error('No file uploaded');
        validateFileType(req.file.mimetype);

        const { buffer, mimetype, originalname } = req.file;
        let extractedText = '';

        // For legacy support, we just behave primarily as a pass-through
        // Actual text extraction is now done by Gemini LLM itself during query,
        // so we can't easily "return text" without a prompt.
        // We'll return a placeholder message. 

        res.json({
            message: 'File processed successfully',
            fileName: originalname,
            fileType: isImage(mimetype) ? 'image' : 'pdf',
            extractedText: '[File uploaded. Please use the chat to ask questions about it.]'
        });

    } catch (error) {
        console.error('Upload Error:', error);
        res.status(500).json({ error: 'Failed to process file', details: error.message });
    }
};
