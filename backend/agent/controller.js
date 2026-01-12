/**
 * controller.js
 * Main orchestration loop for the Autonomous Agent.
 * Think -> Plan -> Act -> Observe
 */

import { AgentState } from './state.js';
import { Planner } from './planner.js';
import { Executor } from './executor.js';

export class AgentController {
    constructor() {
        this.maxIterations = 10;
        this.jobId = null;
    }

    /**
     * Run the agent with a specific goal.
     * @param {string} userGoal 
     * @returns {Promise<string>} Final answer
     */
    async run(userGoal) {
        console.log(`🤖 [Autonomy Agent] Starting run...`);

        // 0. SYSTEM CHECK & RESUME
        const { JobManager } = await import('./jobManager.js');
        const { TaskDecomposer } = await import('./taskDecomposer.js');
        const { SkillMemory } = await import('./skillMemory.js');
        const { ExperienceLogger } = await import('./experienceLogger.js');
        const { BackgroundThinker } = await import('./backgroundThinker.js');
        const { Reflection } = await import('./reflection.js');

        await JobManager.init();

        // Check for active job or create new one
        let job = await JobManager.getActiveJob();
        let currentSubtask = null;

        if (job) {
            console.log(`📂 [Job Manager] Resuming Job: ${job.id} (${job.goal})`);
            if (job.goal !== userGoal && userGoal) {
                console.warn(`⚠️ Switching context from old job to new goal.`);
                job = null; // Force new job creation logic below
            }
        }

        if (!job) {
            console.log(`✨ [Job Manager] New Goal: "${userGoal}"`);

            // 1. DECOMPOSE
            const subtasks = await TaskDecomposer.decompose(userGoal);
            if (subtasks && subtasks.length > 0) {
                console.log(`📋 [Decomposer] Breakdown:`, subtasks);
                job = await JobManager.createJob(userGoal, subtasks);
            } else {
                console.log(`⚡ [Decomposer] Goal is atomic. No breakdown.`);
                job = await JobManager.createJob(userGoal, [userGoal]);
            }
        }

        // Execute Subtasks
        while (job.currentTaskIndex < job.subtasks.length) {
            currentSubtask = job.subtasks[job.currentTaskIndex];
            console.log(`\n🔹 [Job] Executing Subtask ${job.currentTaskIndex + 1}/${job.subtasks.length}: "${currentSubtask.description}"`);

            // Initialize State for this subtask
            const state = new AgentState(currentSubtask.description);
            let currentPlan = null;
            let consecutiveFailures = 0;
            let subtaskComplete = false;

            // Retrieve relevant SKILLS
            const skills = await SkillMemory.retrieve(currentSubtask.description);
            if (skills) {
                console.log(`🧠 [Skills] Retrieved relevant strategies.`);
                state.shortTermMemory.push(`[SKILLS] Consider these past strategies:\n${skills}`);
            }

            while (state.iterations < this.maxIterations && !subtaskComplete) {
                state.iterations++;
                console.log(`\n🔄 [Iteration ${state.iterations}]`);

                // 2. THINK & PLAN
                if (!currentPlan || consecutiveFailures > 0) {
                    console.log(`🧠 [Planning] Generating plan...`);
                    currentPlan = await Planner.plan(state);
                    state.updatePlan(currentPlan);
                }

                if (!Array.isArray(currentPlan) || currentPlan.length === 0) {
                    console.error("❌ Invalid plan. Retrying...");
                    consecutiveFailures++;
                    continue;
                }

                // 3. ACT & OBSERVE
                let planSuccess = true;
                for (const step of currentPlan) {
                    if (step.action === 'final_answer') {
                        // Reflection
                        console.log(`🤔 [Reflection] Validating answer...`);
                        const reflection = await Reflection.reflect(currentSubtask.description, "final_answer", step.input);

                        if (!reflection.success && reflection.shouldReplan) {
                            console.warn(`⚠️ [Self-Correction] Answer rejected: ${reflection.critique}`);
                            state.addObservation({ action: 'reflect', input: 'Validation' }, `Critique: ${reflection.critique}`);
                            planSuccess = false;
                            consecutiveFailures++;
                            currentPlan = null;
                            break;
                        }

                        // Success!
                        console.log(`✅ [Subtask Complete] ${step.input}`);
                        subtaskComplete = true; // Break loop

                        // Log Experience
                        await ExperienceLogger.log(currentSubtask.description, state.observations, step.input, true);

                        // Store new Skill (Simplistic rule: if it took effort > 3 iterations)
                        if (state.iterations > 3) {
                            await SkillMemory.learn(`Solved: ${currentSubtask.description}`, "Plan used: " + JSON.stringify(currentPlan));
                        }

                        break;
                    }

                    // Execute Step
                    const output = await Executor.executeStep(step, state);

                    // Simple error check
                    if (output && output.toLowerCase().includes("error")) {
                        console.warn(`⚠️ [Failure] ${step.action} failed.`);
                        state.addObservation(step, "Tool execution failed.");
                        planSuccess = false;
                        consecutiveFailures++;
                        currentPlan = null;

                        // Log Failure
                        await ExperienceLogger.log(currentSubtask.description, state.observations, output, false);
                        break;
                    }
                }

                if (planSuccess && !subtaskComplete) {
                    currentPlan = null; // Re-plan for next steps
                }
            }

            if (subtaskComplete) {
                job.subtasks[job.currentTaskIndex].status = 'complete';
                job.currentTaskIndex++;
                await JobManager.saveJob(job);
            } else {
                console.error("❌ [Job] Subtask failed max iterations. Pausing Job.");
                return "Job Paused due to failure.";
            }
        }

        console.log(`🎉 [Job] All tasks complete!`);
        job.status = 'complete';
        await JobManager.saveJob(job);

        // Background Thinking
        await BackgroundThinker.processIdle();

        return "Job Complete";
    }
}
