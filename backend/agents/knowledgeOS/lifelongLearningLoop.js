/**
 * lifelongLearningLoop.js
 * Orchestrates Knowledge OS updates.
 */

import { KnowledgeBase } from './knowledgeBase.js';
import { KnowledgeCurator } from './knowledgeCurator.js';
import { KnowledgeReasoner } from './knowledgeReasoner.js';
import { GapAnalyzer } from './gapAnalyzer.js';
import { HeuristicUpdater } from '../selfImprovement/heuristicUpdater.js';
import { ToolMetrics } from '../tools/toolMetrics.js';

export const LifelongLearningLoop = {
    async sync(lastRunTrace) {
        console.log(`🌐 [LifelongLearning] Accessing Knowledge OS...`);

        // 1. Init & Fetch State
        await KnowledgeBase.init();
        const state = KnowledgeBase.getState();

        // 2. Identify Gaps
        const newGaps = GapAnalyzer.analyzeFailures(lastRunTrace);
        newGaps.forEach(gap => KnowledgeBase.addGap(gap));

        // 3. Update Metrics/Heuristics into OS
        state.toolMetrics = ToolMetrics.getAllStats();
        state.heuristics = HeuristicUpdater.getHeuristics();

        // 4. Curate (Deduplication)
        state.heuristics = await KnowledgeCurator.curate(state);

        // 5. Reasoning (Strategic advice)
        const metaAdvice = await KnowledgeReasoner.reason(state);
        KnowledgeBase.addSkill(`[Strategy] ${metaAdvice}`);

        // 6. Persist
        await KnowledgeBase.save();
        console.log(`🌐 [LifelongLearning] OS State Persisted.`);
    }
};
