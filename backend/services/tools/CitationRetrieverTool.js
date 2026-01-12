/**
 * CitationRetrieverTool.js
 * Attaches medical citations and sources from trusted databases (Simulated via LLM Knowledge).
 */
import BaseTool from './BaseTool.js';
import { callLLM } from '../../llm/ollamaAdapter.js';

class CitationRetrieverTool extends BaseTool {
    constructor() {
        super('CitationRetrieverTool', 'Finds and attaches medical citations from trusted sources like CDC or MedlinePlus.');
    }

    async execute(input, context) {
        const topic = input.topic || input.message;


        const prompt = `Provide 2-3 specific citations or links to trusted medical resources (CDC, NIH, MedlinePlus, Mayo Clinic) related to the following topic.
        
        Topic: ${topic}
        
        Return ONLY a JSON array of objects with "source", "title", and "url".`;

        try {
            const responseText = await callLLM(prompt, {
                temperature: 0.1,
                jsonMode: true
            });
            let citations = JSON.parse(responseText);

            // Handle cases where LLM wraps the array in an object
            if (!Array.isArray(citations)) {
                console.log('[CitationRetriever] LLM returned object instead of array, attempting to extract citations...');
                if (citations.citations && Array.isArray(citations.citations)) citations = citations.citations;
                else if (citations.sources && Array.isArray(citations.sources)) citations = citations.sources;
                else if (citations.results && Array.isArray(citations.results)) citations = citations.results;
                else throw new Error('Could not find array in LLM response');
            }

            return this.formatOutput("Citations Retrieved", { citations });
        } catch (error) {
            return await this.handleFailure(error, input);
        }


    }
}

export default new CitationRetrieverTool();
