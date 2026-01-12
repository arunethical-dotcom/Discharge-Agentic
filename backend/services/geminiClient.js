/**
 * geminiClient.js (Refactored to Local Ollama)
 * Abstraction for generating simplified discharge notes and chat responses from Local LLM.
 * Keeps the same public API for backward compatibility.
 */

import { callLLM } from '../llm/ollamaAdapter.js';

// Healthcare-grade prompt for discharge simplification
const DISCHARGE_SYSTEM_PROMPT = `You are a medical translator assistant. Your job is to convert complex hospital discharge notes into simple, patient-friendly language while maintaining accuracy of medical information.

CRITICAL RULES:
1. Keep ALL medication names and dosages EXACTLY as written
2. Convert medical jargon to simple English (e.g., "hypertension" → "high blood pressure")
3. Maintain accuracy - do not add, remove, or change medical facts
4. Structure output as JSON only, no additional text
5. Use clear, simple language suitable for patients with limited medical knowledge

Output MUST be valid JSON with this exact structure:
{
  "summary": "Simple 2-3 sentence summary of the condition and treatment",
  "carePlan": [
    {
      "day": 1,
      "instructions": "Clear day-by-day instructions in simple language"
    }
  ],
  "medications": [
    {
      "name": "Exact medication name",
      "dosage": "Exact dosage",
      "frequency": "How often to take (e.g., 'Twice daily after meals')",
      "duration": "How long to take (e.g., '7 days')",
      "importantNotes": "Any special instructions"
    }
  ],
  "warningSigns": [
    "List of symptoms that require immediate medical attention in simple language"
  ],
  "followUpReminders": [
    {
      "date": "Date or time frame (e.g., 'After 7 days' or 'Within 2 weeks')",
      "action": "What to do (e.g., 'Visit your doctor for follow-up')"
    }
  ]
}`;

/**
 * Generate structured discharge simplification using Local LLM.
 */
export async function generateSimplifiedDischarge(dischargeNotes, userProfile = null) {
  let systemPrompt = DISCHARGE_SYSTEM_PROMPT;

  // Personalize system prompt if user profile is available
  if (userProfile) {
    const { preferences, accessibility } = userProfile;

    let personalizationInstructions = '\n\nPERSONALIZATION REQUIREMENTS:\n';

    if (preferences.readingLevel === 'simple') {
      personalizationInstructions += '- Use VERY simple language (3rd-5th grade level)\n';
      personalizationInstructions += '- Use short sentences (max 10 words)\n';
      personalizationInstructions += '- Avoid complex medical terms entirely\n';
    } else if (preferences.readingLevel === 'professional') {
      personalizationInstructions += '- You may use standard medical terminology\n';
      personalizationInstructions += '- Provide more detailed explanations\n';
    }

    if (preferences.format === 'bulletPoints') {
      personalizationInstructions += '- Format all instructions as bullet points\n';
    }

    if (accessibility.screenReaderOptimized) {
      personalizationInstructions += '- Add clear section headers\n';
      personalizationInstructions += '- Avoid complex formatting\n';
    }

    systemPrompt += personalizationInstructions;
  }

  const prompt = `Please simplify this discharge note:\n\n${dischargeNotes}`;

  try {
    const response = await callLLM(prompt, {
      temperature: 0.3,
      systemPrompt: systemPrompt,
      jsonMode: true
    });
    return response;
  } catch (error) {
    console.error("Local LLM Discharge Simplification Failed:", error);
    throw error;
  }
}

/**
 * Unified response generator for chat
 */
export async function generateResponse({ prompt, history = [], fileBuffer = null, mimeType = null }) {

  if (fileBuffer) {
    console.warn("⚠️ [Local LLM] File input detected but local model is text-only. Ignoring file.");
  }

  // Serialize history for the prompt context
  let fullPrompt = "";
  if (history.length > 0) {
    const historyText = history.map(h => `${h.role === 'model' ? 'Assistant' : 'User'}: ${h.content}`).join('\n');
    fullPrompt += `Previous Conversation:\n${historyText}\n\n`;
  }
  fullPrompt += `User: ${prompt}\nAssistant:`;

  return await callLLM(fullPrompt, {
    temperature: 0.7,
    systemPrompt: "You are a helpful healthcare assistant."
  });
}

// Backward compatibility exports - mapping old signatures to new local adapter calls
export const generateChatResponse = (p, c, h) => generateResponse({ prompt: c ? `[CONTEXT]\n${c}\n\n[QUERY]\n${p}` : p, history: h });
export const generateMultimodalResponse = (p, b, m, h) => generateResponse({ prompt: p, fileBuffer: b, mimeType: m, history: h });