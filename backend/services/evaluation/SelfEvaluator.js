/**
 * SelfEvaluator.js
 * Orchestrates all self-checks and aggregates scores.
 */
import readabilityScorer from './ReadabilityScorer.js';
import completenessChecker from './CompletenessChecker.js';
import safetyCoverageAnalyzer from './SafetyCoverageAnalyzer.js';

class SelfEvaluator {

    async evaluate(context) {
        // context = { outputText, sourceText, safetyAudit }
        console.log('[SelfEvaluator] Starting comprehensive evaluation...');

        // 1. Readability
        const readability = readabilityScorer.calculate(context.outputText);

        // 2. Completeness (Async LLM Check)
        const completeness = await completenessChecker.check(context.outputText, context.sourceText || '');

        // 3. Safety Coverage
        const safetyCoverage = safetyCoverageAnalyzer.analyze(context.outputText, context.safetyAudit);

        // Aggregate Score
        const aggregateScore = (
            (readability.readingEase * 0.2) + // 20% weight
            (completeness.score * 0.4) +      // 40% weight
            (safetyCoverage.score * 0.4)      // 40% weight
        );

        return {
            aggregateScore: Math.round(aggregateScore),
            readability,
            completeness,
            safetyCoverage,
            passed: aggregateScore > 70 && safetyCoverage.fullyCovered
        };
    }
}

export default new SelfEvaluator();
