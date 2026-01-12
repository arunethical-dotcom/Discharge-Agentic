/**
 * toolMetrics.js
 * Tracks usage, success rates, and latency for tools.
 */

const toolStats = new Map();

export const ToolMetrics = {
    recordUsage(toolName, success, latencyMs) {
        if (!toolStats.has(toolName)) {
            toolStats.set(toolName, { calls: 0, successes: 0, failures: 0, totalLatency: 0 });
        }

        const stats = toolStats.get(toolName);
        stats.calls++;
        if (success) stats.successes++;
        else stats.failures++;
        stats.totalLatency += latencyMs;
    },

    getStats(toolName) {
        const stats = toolStats.get(toolName);
        if (!stats) return null;

        return {
            calls: stats.calls,
            successRate: (stats.successes / stats.calls).toFixed(2),
            avgLatency: (stats.totalLatency / stats.calls).toFixed(0) + 'ms'
        };
    },

    getAllStats() {
        return Object.fromEntries(toolStats);
    }
};
