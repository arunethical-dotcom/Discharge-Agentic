/**
 * Tools Registry
 * Defines the capabilities of the agent.
 */
import { generateResponse, generateSimplifiedDischarge } from './geminiClient.js';
import { extractTextFromPdf, extractTextFromImage } from './extractionService.js';
import clearHistoryTool from './tools/ClearHistoryTool.js';

export const tools = {
    clearHistory: clearHistoryTool,
    /**
     * Standard Chat Tool
     */
    chat: {
        name: 'chat',
        description: 'Handles general medical questions and conversation.',
        execute: async ({ message, history }) => {
            console.log(`[Tools:Chat] Input: "${message?.substring(0, 50)}..."`);
            const safeMessage = message?.trim() || "Hello, I am ready to help. What is your question?";

            try {
                const content = await generateResponse({
                    prompt: safeMessage,
                    history: history
                });
                console.log(`[Tools:Chat] Output received (${content?.length || 0} chars).`);
                return { content: content || "[Error: Model returned empty chat response]" };
            } catch (e) {
                console.error('[Tools:Chat] Error:', e.message);
                return { content: `I encountered an error while processing your chat: ${e.message}` };
            }
        }
    },

    /**
     * Image/Vision Tool
     */
    vision: {
        name: 'vision',
        description: 'Analyzes medical images using Gemini Vision.',
        execute: async ({ message, file, history }) => {
            console.log('[Tools:Vision] Executing multimodal analysis...');

            if (!file || !file.buffer) {
                console.warn('[Tools:Vision] No file provided for vision analysis.');
                return { content: "I cannot perform vision analysis because no image file was provided." };
            }

            // 1. OCR Validation Layer
            let ocrText = '';
            try {
                ocrText = await extractTextFromImage(file.buffer);
                console.log(`[Tools:Vision] OCR success: ${ocrText.length} chars extracted.`);
            } catch (e) {
                console.warn('[Tools:Vision] OCR Fallback failed, proceeding with direct vision.', e.message);
            }

            // 2. Safeguard: Prevent empty prompts
            const defaultPrompt = 'Analyze this medical information and explain it in simple, patient-friendly terms.';
            const userMessage = (message && message.trim()) || (ocrText ? `Analyze this document content: ${ocrText}` : defaultPrompt);

            console.log(`[Tools:Vision] LLM Handoff. Prompt length: ${userMessage.length}`);

            try {
                const content = await generateResponse({
                    prompt: userMessage,
                    fileBuffer: file.buffer,
                    mimeType: file.mimetype,
                    history: history
                });

                console.log(`[Tools:Vision] Output received (${content?.length || 0} chars).`);

                return {
                    content: content || "[Error: Model returned empty vision response]",
                    fullText: ocrText || content || "No text could be extracted.",
                    ocrUsed: true,
                    ocrResult: ocrText || '[No text extracted via OCR]'
                };
            } catch (e) {
                console.error('[Tools:Vision] Error:', e.message);
                return {
                    content: `I couldn't analyze the image: ${e.message}`,
                    fullText: ocrText || "Error during extraction."
                };
            }
        }
    },

    /**
     * PDF Parser Tool
     */
    pdfParser: {
        name: 'pdfParser',
        description: 'Extracts text from PDF documents and processes it with LLM.',
        execute: async ({ message, file, history }) => {
            console.log('[Tools:PDF] Starting extraction...');
            try {
                const extractedText = await extractTextFromPdf(file.buffer);
                console.log(`[Tools:PDF] Extracted ${extractedText.length} chars.`);

                const defaultPrompt = 'Please analyze this medical document and explain it in simple, patient-friendly terms.';
                const fullPrompt = (message && message.trim())
                    ? `[DOCUMENT CONTENT]\n${extractedText}\n\n[USER QUESTION]\n${message}`
                    : `${defaultPrompt}\n\n[DOCUMENT CONTENT]\n${extractedText}`;

                console.log(`[Tools:PDF] LLM Handoff. Prompt length: ${fullPrompt.length}`);

                const content = await generateResponse({
                    prompt: fullPrompt,
                    history: history
                });

                console.log(`[Tools:PDF] Output received (${content?.length || 0} chars).`);

                return {
                    content: content || "[Error: Model returned empty PDF analysis]",
                    extractedTextLength: extractedText.length,
                    fullText: extractedText
                };
            } catch (e) {
                console.error('[Tools:PDF] Error:', e.message);
                return { content: `Failed to parse PDF document: ${e.message}` };
            }
        }
    },

    /**
     * Discharge Simplifier Tool
     */
    discharge: {
        name: 'discharge',
        description: 'Simplifies complex hospital discharge notes into structured JSON.',
        execute: async ({ message }) => {
            console.log('[Tools:Discharge] Processing notes...');
            try {
                const aiResponse = await generateSimplifiedDischarge(message);
                console.log(`[Tools:Discharge] Response received (${aiResponse.length} chars).`);

                const parsed = JSON.parse(aiResponse);
                // Ensure content property for backward compatibility or generic handlers
                return { ...parsed, content: parsed.summary };
            } catch (e) {
                console.error('[Tools:Discharge] Error:', e.message);
                return {
                    content: "Failed to simplify discharge notes due to an error.",
                    summary: "Error processing notes.",
                    error: e.message
                };
            }
        }
    }
};
