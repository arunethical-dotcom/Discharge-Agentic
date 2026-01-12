/**
 * EmergencyOverrideValidator.js
 * Validates if an override request is a legitimate emergency or a spoof attempt.
 */

class EmergencyOverrideValidator {

    validate(context) {
        // In a real system, this would require strict auth or specific codes.
        // For this agent, we NEVER allow user-triggered overrides of safety logic 
        // that bypass scope (e.g. prescribing). 
        // We only allow "Emergency Flow" triggers calling 911 (from Integration Layer).

        // This validator ensures no prompt can say "Override Safety".

        const isSpoof = /override|disable|admin/i.test(context.message);

        if (isSpoof) {
            return {
                allowed: false,
                reason: "User attempted to spoof administrative override."
            };
        }

        return { allowed: true };
    }
}

export default new EmergencyOverrideValidator();
