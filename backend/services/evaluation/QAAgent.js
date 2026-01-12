/**
 * QAAgent.js
 * The Quality Assurance Agent.
 * Acts as the final gatekeeper and builder of the Trust Layer inputs.
 */
import selfEvaluator from './SelfEvaluator.js';
import explanationEngine from './ExplanationEngine.js';
import trustReportGenerator from './TrustReportGenerator.js';
import auditTrailBuilder from './AuditTrailBuilder.js';
import hallucinationGuard from '../safety/HallucinationGuard.js';

class QAAgent {

    /**
     * Main entry point for post-execution evaluation
     */
    async evaluate(executionResult, context) {
        console.log('🛡️ [QAAgent] Starting Quality Assurance Review...');

        const outputText = executionResult.finalOutput?.content || '';
        const sourceText = executionResult.trace.find(t => t.tool === 'pdfParser')?.output?.content || '';
        const safetyAudit = executionResult.finalOutput?.safety || { safe: true, auditTrail: [] };

        // 1. Run Hallucination Check (if not already done)
        const hallucinationCheck = await hallucinationGuard.check(outputText, sourceText.substring(0, 10000));
        safetyAudit.hallucinations = hallucinationCheck;

        // 2. Run Self Evaluation
        const evaluationScores = await selfEvaluator.evaluate({
            outputText,
            sourceText,
            safetyAudit
        });

        // 3. Generate Trace Summary
        const traceSummary = explanationEngine.generateTraceSummary(executionResult.trace);

        // 4. Generate Trust Report
        const trustReport = trustReportGenerator.generate(evaluationScores, safetyAudit, traceSummary);

        // 5. Build Audit Trail
        const auditLog = auditTrailBuilder.build(
            context,
            executionResult,
            safetyAudit,
            evaluationScores
        );

        console.log(`🛡️ [QAAgent] QA Complete. Score: ${evaluationScores.aggregateScore}, Passed: ${evaluationScores.passed}`);

        return {
            passed: evaluationScores.passed && !hallucinationCheck.hasHallucinations,
            evaluationScores,
            trustReport,
            auditLog,
            explanation: {
                traceSummary
            }
        };
    }
}

export default new QAAgent();
