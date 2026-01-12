/**
 * strategyEvaluator.js
 * Analyzes execution traces to find issues.
 */

export const StrategyEvaluator = {
    evaluate(metrics) {
        const issues = [];
        let success = true;

        if (metrics.toolFailures > 0) {
            issues.push("tool_failure");
            success = false;
        }

        if (metrics.safetyViolations > 0) {
            issues.push("unsafe_plan");
            success = false; // Critical failure
        }

        return { success, issues };
    }
};
