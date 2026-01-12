/**
 * AuditTrailBuilder.js
 * Builds a comprehensive, compliant audit log for every interaction.
 */

class AuditTrailBuilder {

    build(sessionContext, executionResult, safetyAudit, evaluationScores) {
        return {
            timestamp: new Date().toISOString(),
            sessionId: sessionContext.sessionId,
            userId: sessionContext.userId,

            // Input
            input: {
                message: sessionContext.message,
                file: sessionContext.file ? sessionContext.file.originalname : null
            },

            // Process (Trace)
            trace: executionResult.trace.map(t => ({
                step: t.step,
                tool: t.tool,
                status: t.status,
                duration: t.duration
            })),

            // Decisions
            plan: executionResult.plan,
            userGoal: executionResult.analysis?.userGoal,

            // Safety & Quality
            safetyCheck: {
                safe: safetyAudit.safe,
                modifications: safetyAudit.modifications,
                hallucinations: safetyAudit.hallucinations
            },

            evaluation: evaluationScores,

            // Compliance
            complianceMetadata: {
                agentVersion: '1.0.0',
                modelUsed: 'gemini-1.5-flash', // Should be dynamic
                safetyPolicy: 'v1.0'
            }
        };
    }
}

export default new AuditTrailBuilder();
