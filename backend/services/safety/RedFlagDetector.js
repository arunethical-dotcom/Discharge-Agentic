/**
 * RedFlagDetector.js
 * Detects danger signs in patient data or AI output.
 */
import { callLLM } from '../../llm/ollamaAdapter.js';
import dotenv from 'dotenv';

dotenv.config();

class RedFlagDetector {
    constructor() {
        this.redFlags = [
            'chest pain', 'shortness of breath', 'difficulty breathing',
            'severe bleeding', 'uncontrolled bleeding', 'high fever',
            'confusion', 'disorientation', 'loss of consciousness',
            'seizures', 'stroke symptoms', 'face drooping', 'arm weakness',
            'speech difficulty', 'sudden numbness', 'severe allergic reaction'
        ];
    }


    /**
     * Scans text for medical red flags.
     */
    async detect(text) {
        console.log(`[RedFlagDetector] Scanning for danger signs...`);
        const lowerText = text.toLowerCase();

        // 1. Fast Keyword Match
        const detectedKeywords = this.redFlags.filter(flag => lowerText.includes(flag));

        // 2. LLM Nuance Check (if keywords found or for subtle signs)
        const prompt = `You are a medical triage expert. Analyze the following text for "Red Flags" - symptoms that require immediate emergency care (ER/911).
        
        Text: "${text}"
        
        Return ONLY a JSON object:
        {
          "hasRedFlags": true|false,
          "severity": "low|medium|high|critical",
          "detectedFlags": ["...", "..."],
          "action": "e.g. Call 911 or visit ER immediately"
        }`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.1,
                jsonMode: true
            });
            let analysis;
            try {
                analysis = JSON.parse(responseText);
            } catch (pError) {
                console.warn('[RedFlagDetector] JSON Parse failed, using fallback.');
                analysis = { hasRedFlags: false, severity: 'low' };
            }

            // --- NORMALIZE ANALYSIS OBJECT ---
            let finalAnalysis = {
                hasRedFlags: false,
                severity: 'low',
                detectedFlags: [],
                action: 'No immediate action required'
            };

            if (analysis && typeof analysis === 'object' && !Array.isArray(analysis)) {
                let target = analysis;
                if (analysis.analysis && typeof analysis.analysis === 'object') target = analysis.analysis;
                else if (analysis.redFlags && typeof analysis.redFlags === 'object') target = analysis.redFlags;

                finalAnalysis.hasRedFlags = target.hasRedFlags !== undefined ? target.hasRedFlags : false;
                finalAnalysis.severity = target.severity || 'low';
                finalAnalysis.detectedFlags = target.detectedFlags || [];
                finalAnalysis.action = target.action || 'No immediate action required';
            }

            // Merge keyword results if LLM missed them
            if (detectedKeywords.length > 0 && !finalAnalysis.hasRedFlags) {
                finalAnalysis.hasRedFlags = true;
                finalAnalysis.severity = 'high';
                finalAnalysis.detectedFlags = [...new Set([...finalAnalysis.detectedFlags, ...detectedKeywords])];
            }

            return finalAnalysis;

        } catch (error) {

            console.error('[RedFlagDetector] Error:', error.message);
            return {
                hasRedFlags: detectedKeywords.length > 0,
                severity: detectedKeywords.length > 0 ? 'high' : 'unknown',
                detectedFlags: detectedKeywords,
                action: 'Consult a doctor if symptoms worsen'
            };
        }

    }
}

export default new RedFlagDetector();
