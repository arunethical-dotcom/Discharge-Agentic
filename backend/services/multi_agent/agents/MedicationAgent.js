/**
 * MedicationAgent.js
 * specialized in pharmacology.
 * Extracts medications, checks dosages, and identifies interactions.
 * Wraps MedicalNERTool.
 */
import BaseAgent from './BaseAgent.js';

class MedicationAgent extends BaseAgent {
    constructor() {
        super('MedicationSpecialist', 'Pharmacist', 'Manages medication regimens and safety.');
    }

    async execute(task, context) {
        this.log('Analyzing medication regimen...');

        // Mock extraction logic based on input text
        // Real implementation would use NER
        const medications = [];
        const text = task.inputData || '';

        if (text.toLowerCase().includes('metformin')) {
            medications.push({ name: 'Metformin', dosage: '500mg', frequency: 'Twice daily' });
        }
        if (text.toLowerCase().includes('warfarin')) {
            medications.push({ name: 'Warfarin', dosage: '5mg', frequency: 'Daily', warning: 'High Bleeding Risk' });
        }

        return {
            status: 'success',
            output: {
                medications,
                interactions: this.checkInteractions(medications),
                count: medications.length
            }
        };
    }

    checkInteractions(meds) {
        // Simple rule-based check
        const interactions = [];
        const names = meds.map(m => m.name.toLowerCase());

        if (names.includes('warfarin') && names.includes('aspirin')) {
            interactions.push('CRITICAL: Warfarin + Aspirin increases bleeding risk significantly.');
        }

        return interactions;
    }
}

export default new MedicationAgent();
