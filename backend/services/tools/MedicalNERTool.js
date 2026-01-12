/**
 * MedicalNERTool.js
 * Extracts medical entities (Meds, Dosages, Diagnoses) from text.
 */
import BaseTool from './BaseTool.js';
import { callLLM } from '../../llm/ollamaAdapter.js';
import dotenv from 'dotenv';

dotenv.config();

class MedicalNERTool extends BaseTool {
    constructor() {
        super('MedicalNERTool', 'Extracts medical entities like medications, doses, and diagnoses.');
    }

    async execute(input, context) {
        const textToAnalyze = input.text || input.message;


        const systemPrompt = `You are a medical data extraction expert. Extract all medications, dosages, frequencies, and diagnoses from the provided text.
        
        Rules:
        1. Return ONLY a JSON object.
        2. Be extremely precise with medication names and dosages.
        
        Structure:
        {
          "medications": [{ "name": "...", "dosage": "...", "frequency": "..." }],
          "diagnoses": ["...", "..."],
          "procedures": ["...", "..."]
        }`;

        try {
            const responseText = await callLLM(`${systemPrompt}\n\nText: ${textToAnalyze}`, {
                temperature: 0.1,
                jsonMode: true
            });
            let entities = JSON.parse(responseText);

            // Handle non-object responses
            if (typeof entities !== 'object' || entities === null) {
                console.warn('[MedicalNER] LLM returned non-object response, using fallback.');
                entities = { medications: [], diagnoses: [], procedures: [] };
            }

            // Handle wrapping SAFELY
            if (entities.entities && typeof entities.entities === 'object') {
                console.log('[MedicalNER] Extracting "entities" object');
                entities = entities.entities;
            }

            entities.medications = entities.medications || [];
            entities.diagnoses = entities.diagnoses || [];
            entities.procedures = entities.procedures || [];



            return this.formatOutput(JSON.stringify(entities, null, 2), { entities });
        } catch (error) {
            return await this.handleFailure(error, input);
        }


    }
}

export default new MedicalNERTool();
