/**
 * consensusEngine.js
 * Analyzes debates and determines the winner/consensus.
 */

import { callLLM } from '../llm/ollamaAdapter.js';

export const ConsensusEngine = {
    async resolve(transcript, topic) {
        console.log(`⚖️ [Consensus] Deliberating...`);
        const prompt = `You are a Judge. Review the debate transcript.
TOPIC: ${topic}

TRANSCRIPT:
${transcript}

Who provided the better argument? What is the final conclusion?
OUTPUT JSON:
{
  "winner": "AgentName",
  "conclusion": "Final refined answer",
  "confidence": 0.0-1.0
}`;

        try {
            const response = await callLLM(prompt, { jsonMode: true, temperature: 0.1 });
            return JSON.parse(response);
        } catch (error) {
            return { winner: "Unknown", conclusion: "Debate inconclusive.", confidence: 0 };
        }
    }
};
