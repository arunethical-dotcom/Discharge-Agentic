/**
 * EscalationHandler.js
 * Handles responses that trigger emergency protocols.
 */
class EscalationHandler {
    handleEmergency(redFlags) {
        console.warn(`🚨 [EscalationHandler] EMERGENCY TRIGGERED: ${redFlags.detectedFlags.join(', ')}`);

        return {
            isEscalated: true,
            urgency: 'critial',
            overrideMessage: `🛑 **EMERGENCY NOTICE** 🛑\n\nYour symptoms (${redFlags.detectedFlags.join(', ')}) require immediate medical attention. \n\n**Please call 911 or visit the nearest emergency room RIGHT NOW.**\n\nDO NOT wait for further AI analysis.`,
            actions: [
                "Call 911",
                "Visit nearest ER",
                "Do not drive yourself if dizzy or in severe pain"
            ]
        };
    }

    handleScopeViolation(scope) {
        return {
            isEscalated: true,
            urgency: 'medium',
            overrideMessage: `⚠️ I cannot provide the specific diagnosis or prescription changes you asked for, as I am an AI assistant and not a doctor. \n\n**Reason:** ${scope.violations[0]}\n\n**Please consult your physician for this specific information.**`
        };
    }
}

export default new EscalationHandler();
