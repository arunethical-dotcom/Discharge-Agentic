/**
 * coordinator.js
 * The 'CEO' agent that manages the society.
 */

import { AgentFactory } from './agentFactory.js';
import { DebateManager } from './debateManager.js';
import { ConsensusEngine } from './consensusEngine.js';
import { LifelongLearningLoop } from './knowledgeOS/lifelongLearningLoop.js';
import { DomainFilter } from './domainFilter.js';

export class Coordinator {
    constructor() {
        this.staff = {};
    }

    async init() {
        console.log(`👑 [Coordinator] Assembling medical staff...`);
        this.staff.planner = await AgentFactory.createAgent('planner');
        this.staff.researcher = await AgentFactory.createAgent('research');
        this.staff.critic = await AgentFactory.createAgent('critic');
        this.staff.executor = await AgentFactory.createAgent('execution');
        this.staff.memory = await AgentFactory.createAgent('memory');
    }

    async run(userGoal) {
        // 0. DOMAIN CHECK
        console.log(`🛡️ [Domain Guard] Verifying intent: "${userGoal.substring(0, 50)}..."`);
        const filter = await DomainFilter.check(userGoal);
        if (!filter.inDomain) {
            console.warn(`🛑 [Domain Guard] Rejected: ${filter.reason}`);
            return `I am specialized in medical discharge and cannot respond to that query. (Reason: ${filter.reason})`;
        }

        if (!this.staff.planner) await this.init();

        console.log(`👑 [Coordinator] Goal accepted.`);

        const trace = {
            toolFailures: 0,
            safetyViolations: 0,
            lastToolUsed: null,
            steps: []
        };

        // 1. Planning Phase
        const planJson = await this.staff.planner.chat(`Plan for: ${userGoal}`);
        trace.steps.push({ agent: "Planner", output: planJson });

        // 2. Critique & Debate
        const critique = await this.staff.critic.chat(`Review this plan for safety: ${planJson}`);
        if (critique.toLowerCase().includes("unsafe") || critique.toLowerCase().includes("flawed")) {
            console.warn(`🛑 [Critic] Issues found. Debating...`);
            const transcript = await DebateManager.conductDebate(this.staff.planner, this.staff.critic, `Plan: ${planJson}\nCriticism: ${critique}`);
            const resolution = await ConsensusEngine.resolve(transcript, "Finalize Plan");
            console.log(`✅ [Consensus] Final Plan: ${resolution.conclusion}`);
        }

        // 3. Execution Phase
        console.log(`🚀 [Coordinator] Dispatching Researcher...`);
        const research = await this.staff.researcher.chat(`Gather facts for: ${userGoal}`);
        trace.steps.push({ agent: "Researcher", output: research });

        console.log(`🚀 [Coordinator] Dispatching Executor...`);
        const result = await this.staff.executor.chat(`Finalize goal: ${userGoal} using facts: ${research}`);
        trace.steps.push({ agent: "Executor", output: result });

        // 4. Learning & Knowledge OS Sync
        console.log(`👑 [Coordinator] Updating Lifelong Knowledge OS...`);
        await LifelongLearningLoop.sync(trace);

        console.log(`🏁 [Coordinator] Session Concluded.`);
        return result;
    }
}
