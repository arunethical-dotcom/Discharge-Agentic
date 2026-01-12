/**
 * gapAnalyzer.js
 * Scans for missing capabilities based on failures.
 */

export const GapAnalyzer = {
    analyzeFailures(traceData) {
        const gaps = [];

        if (traceData.toolFailures > 0) {
            gaps.push(`Reliability gap in tool: ${traceData.lastToolUsed}`);
        }

        if (traceData.safetyViolations > 0) {
            gaps.push("Safety domain expert knowledge missing.");
        }

        return gaps;
    }
};
