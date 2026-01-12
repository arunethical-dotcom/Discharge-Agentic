/**
 * Memory Policy Enforcer
 * Validates memory updates against safety and privacy rules.
 * Prevents storage of real patient identifiers (PII).
 */

class MemoryPolicyEnforcer {
    constructor() {
        this.pats = {
            ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
            phone: /\b\d{3}-\d{3}-\d{4}\b/g,
            email: /\b[A-Za-z0-0._%+-]+@[A-Za-z0-0.-]+\.[A-Z|a-z]{2,}\b/g,
            dob: /\b\d{2}\/\d{2}\/\d{4}\b/g, // Simplified DOB
        };
    }

    /**
     * Checks if a string contains potential PII
     */
    containsPII(text) {
        if (typeof text !== 'string') return false;

        for (const key in this.pats) {
            if (this.pats[key].test(text)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Validates data before storage
     */
    validateForStorage(data) {
        // Recursively check for PII in objects/arrays
        const checkPII = (val) => {
            if (typeof val === 'string') {
                if (this.containsPII(val)) return true;
            } else if (Array.isArray(val)) {
                return val.some(checkPII);
            } else if (typeof val === 'object' && val !== null) {
                return Object.values(val).some(checkPII);
            }
            return false;
        };

        if (checkPII(data)) {
            throw new Error('Potential PII detected in memory update. Action blocked for safety.');
        }

        return true;
    }

    /**
     * De-identifies data by replacing potential names or identifiers
     * (Basic implementation - in real system would use a more robust NER)
     */
    sanitize(text) {
        if (typeof text !== 'string') return text;
        let sanitized = text;
        for (const key in this.pats) {
            sanitized = sanitized.replace(this.pats[key], `[REDACTED ${key.toUpperCase()}]`);
        }
        return sanitized;
    }
}

export default new MemoryPolicyEnforcer();
