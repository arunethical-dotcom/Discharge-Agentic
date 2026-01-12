/**
 * learningLoop.js
 * The main engine for self-improvement.
 */

import { StrategyEvaluator } from './strategyEvaluator.js';
import { HeuristicUpdater } from './heuristicUpdater.js';
import { ToolOptimization } from './toolOptimization.js';
import { RiskAdjuster } from './riskAdjuster.js';

export const LearningLoop = {
    async run(traceData) {
        console.log(`🎓 [LearningLoop] Analyzing run...`);

        // 1. Evaluate
        const evaluation = StrategyEvaluator.evaluate(traceData);

        // 2. Update Heuristics
        await HeuristicUpdater.learn(evaluation.issues);

        // 3. Update Tool Preference
        if (traceData.lastToolUsed) {
            await ToolOptimization.adjust(traceData.lastToolUsed, evaluation.success);
        }

        // 4. Update Risk
        const incidentCount = evaluation.issues.includes("unsafe_plan") ? 1 : 0;
        await RiskAdjuster.update(incidentCount);

        console.log(`🎓 [LearningLoop] Updates complete.`);
    }
};
