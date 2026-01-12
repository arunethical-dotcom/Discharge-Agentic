/**
 * AgentBrain.js
 * The core autonomous brain of the Healthcare Discharge Agent.
 */
import DecisionPlanner from './DecisionPlanner.js';
import StepGenerator from './StepGenerator.js';
import GoalTracker from './GoalTracker.js';
import MemoryInterface from './MemoryInterface.js';
import ToolRouter from './ToolRouter.js';
import SafetyGovernor from './safety/SafetyGovernor.js';
import PersonalizationEngine from './personalization/PersonalizationEngine.js';
import SchedulePlanner from './actions/SchedulePlanner.js';
import ReminderEngine from './actions/ReminderEngine.js';
import FollowUpAgent from './actions/FollowUpAgent.js';
import ScheduleFormatter from './actions/ScheduleFormatter.js';
import QAAgent from './evaluation/QAAgent.js';

class AgentBrain {
    /**
     * The Agent Loop: Observe → Plan → Decide → Act → Verify → Recover → Respond → Remember
     */
    async execute({ message = '', file = null, sessionId = 'default', history = [] }) {
        console.log(`\n🧠 [AgentBrain] starting execution loop...`);

        // 1. OBSERVE & REMEMBER (Initial)
        const stm = await MemoryInterface.getShortTermMemory(sessionId);
        const ltm = await MemoryInterface.getLongTermMemory(sessionId, message);

        const context = {
            message,
            file,
            history: history.length > 0 ? history : stm,
            facts: ltm.map(f => f.content),
            sessionId,
            userId: sessionId // Simplification: using sessionId as userId for now
        };

        // 1b. PERSONALIZATION (Inject user context)
        const userProfile = await PersonalizationEngine.startSession(sessionId, context.userId);
        context.personalization = PersonalizationEngine.getPersonalizationContext(context.userId);
        context.userProfile = userProfile;

        console.log(`[AgentBrain] Personalization context loaded.`);

        // 2. DECIDE (Analyze document type and goal)
        console.log(`[AgentBrain] Analyzing intent...`);
        const analysis = await DecisionPlanner.analyze(context);

        // 3. PLAN (Generate steps)
        console.log(`[AgentBrain] Designing strategy...`);
        const plan = await StepGenerator.generatePlan(analysis, context);

        GoalTracker.initGoal(sessionId, analysis.userGoal, plan);

        // 4. ACT (Delegate to ToolRouter)
        console.log(`[AgentBrain] Delegating execution to ToolRouter...`);
        const executionResult = await ToolRouter.route(plan, context);

        // 5. VERIFY (Healthcare-grade Safety Audit)
        const lastResult = executionResult.finalOutput;
        const safetyAudit = await SafetyGovernor.govern(lastResult?.content || '', {
            message,
            fullSourceText: executionResult.trace.find(t => t.tool === 'pdfParser' || t.tool === 'vision')?.output?.content,
            citations: executionResult.trace.find(t => t.tool === 'citations')?.output?.metadata?.citations
        });

        // Update Goal Tracker with final results
        executionResult.trace.forEach(t => {
            GoalTracker.updateStep(sessionId, t.step, t.status === 'success' ? 'completed' : 'failed', { tool: t.tool });

            // Track interaction for behavioral learning
            PersonalizationEngine.trackInteraction(sessionId, {
                type: 'tool_execution',
                tool: t.tool,
                status: t.status,
                content: t.output?.content || ''
            });
        });

        // Track user message
        PersonalizationEngine.trackInteraction(sessionId, {
            type: 'user_query',
            content: message
        });

        // 6. RESPOND & REMEMBER
        const finalResponse = {
            plan: plan,
            analysis: analysis,
            result: {
                ...lastResult,
                content: safetyAudit.safeContent, // May be overridden by Escalation Notice
                safety: safetyAudit
            },
            trace: executionResult.trace,
            completionRate: GoalTracker.getCompletionRate(sessionId),
            auditTrail: safetyAudit.auditTrail
        };

        // 6. PERSONALIZE FINAL OUTPUT
        console.log(`[AgentBrain] Personalizing final output...`);
        finalResponse.result.content = await PersonalizationEngine.personalizeOutput(
            sessionId,
            finalResponse.result.content,
            this
        );

        // 7. END SESSION & LEARN
        PersonalizationEngine.endSession(sessionId);

        // 8. CREATE SCHEDULE & REMINDERS (if discharge plan was generated)
        if (analysis.documentType === 'discharge' && lastResult?.metadata?.fullSummary) {
            console.log(`[AgentBrain] Creating schedule and reminders...`);

            try {
                const carePlan = lastResult.metadata.fullSummary;
                const schedule = SchedulePlanner.generateSchedule({
                    ...carePlan,
                    userId: context.userId,
                    id: `plan-${sessionId}-${Date.now()}`
                }, userProfile);

                const reminders = ReminderEngine.createRemindersFromSchedule(schedule, userProfile);

                // Schedule milestone check-ins
                const checkIns = FollowUpAgent.scheduleMilestoneCheckIns(
                    context.userId,
                    new Date()
                );

                finalResponse.schedule = schedule;
                finalResponse.reminders = {
                    count: reminders.length,
                    upcoming: ReminderEngine.getUpcomingReminders(context.userId, 24)
                };
                finalResponse.checkIns = checkIns;

                // Add Formatted Views
                finalResponse.formattedSchedule = {
                    timeline: ScheduleFormatter.toTimeline(schedule),
                    checklist: ScheduleFormatter.toChecklist(schedule),
                    screenReader: ScheduleFormatter.toScreenReader(schedule),
                    calendar: ScheduleFormatter.toCalendarFormat(schedule)
                };

                console.log(`[AgentBrain] Created ${reminders.length} reminders and ${checkIns.length} check-ins`);
            } catch (error) {
                console.error(`[AgentBrain] Failed to create schedule/reminders:`, error.message);
            }
        }

        // Automatic long-term memory update
        if (analysis.documentType === 'discharge' && lastResult?.content) {
            await MemoryInterface.remember(sessionId, `Processed ${analysis.documentType} for ${analysis.userGoal}`);
        }

        // 9. QUALITY & TRUST ASSURANCE (New Layer)
        console.log(`[AgentBrain] Running Quality Assurance & Trust checks...`);
        const qaResult = await QAAgent.evaluate(executionResult, context);

        // Attach QAAgent outputs to final response
        finalResponse.trust = {
            report: qaResult.trustReport,
            scores: qaResult.evaluationScores,
            passed: qaResult.passed
        };
        finalResponse.auditLog = qaResult.auditLog;
        finalResponse.explanation = qaResult.explanation;

        if (!qaResult.passed) {
            console.warn(`⚠️ [AgentBrain] Quality Assurance Checks FAILED.`);
            console.warn(`   Validation Issues: `, qaResult.evaluationScores);
            // In a real system, this would trigger Replanning (Loop back to Step 3)
            // For now, we flag it in the response
            finalResponse.status = 'requires_review';
        }

        console.log(`🧠 [AgentBrain] Execution complete.\n`);
        return finalResponse;
    }
}

export default new AgentBrain();
