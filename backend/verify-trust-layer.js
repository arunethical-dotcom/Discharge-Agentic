/**
 * verify-trust-layer.js
 * Verifies the Trust, Explainability, and Self-Evaluation components.
 */
import QAAgent from './services/evaluation/QAAgent.js';
import ExplanationEngine from './services/evaluation/ExplanationEngine.js';
import ReadabilityScorer from './services/evaluation/ReadabilityScorer.js';
import CompletenessChecker from './services/evaluation/CompletenessChecker.js';
import dotenv from 'dotenv';

dotenv.config();

// Mock Data
const MOCK_EXECUTION_RESULT = {
    finalOutput: {
        content: "Take Metformin 500mg twice daily with meals to lower your blood sugar. Monitor for dizziness.",
        safety: { safe: true, auditTrail: [] }
    },
    trace: [
        { tool: 'pdfParser', status: 'success', output: { content: "Source doc..." } },
        { tool: 'medicalNER', status: 'success' },
        { tool: 'simplifier', status: 'success' }
    ]
};

const MOCK_CONTEXT = {
    sessionId: 'test-trust-session',
    userId: 'user-123'
};

async function runVerification() {
    console.log('🧪 Starting Trust Layer Verification...\n');

    // 1. Test Readability Scorer
    console.log('🔹 [1] Testing Readability Scorer...');
    const simpleText = "Wash your hands with soap. Eat healthy food.";
    const complexText = "The pharmacokinetics of the medication necessitates adherence to a strict regimen.";

    const score1 = ReadabilityScorer.calculate(simpleText);
    const score2 = ReadabilityScorer.calculate(complexText);

    console.log(`   Simple Text Grade: ${score1.gradeLevel} (Expected < 6)`);
    console.log(`   Complex Text Grade: ${score2.gradeLevel} (Expected > 10)`);

    // 2. Test Explanation Engine
    console.log('\n🔹 [2] Testing Explanation Engine...');
    const explanation = await ExplanationEngine.explainDecision("Prescribe Metformin", "Patient has Type 2 Diabetes");
    console.log(`   Explanation: "${explanation}"`);

    // 3. Test Full QA Agent Flow
    console.log('\n🔹 [3] Testing QAAgent Flow...');

    try {
        const result = await QAAgent.evaluate(MOCK_EXECUTION_RESULT, MOCK_CONTEXT);

        console.log(`   QA Pass Status: ${result.passed}`);
        console.log(`   Aggregated Score: ${result.evaluationScores.aggregateScore}`);

        console.log('\n   --- Trust Report (Patient Summary) ---');
        console.log(`   ${result.trustReport.patientSummary}`);

        console.log('\n   --- Audit Log ---');
        console.log(`   Generated Log with ${result.auditLog.trace.length} steps.`);

        if (result.trustReport && result.auditLog) {
            console.log('✅ QA Flow Verified.');
        } else {
            console.error('❌ QA Flow Missing Outputs.');
        }

    } catch (e) {
        console.error('❌ QA Flow Failed:', e.message);
    }

    console.log('\n✅ VERIFICATION COMPLETE.');
}

runVerification();
