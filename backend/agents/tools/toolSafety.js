/**
 * toolSafety.js
 * Validates tool execution against safety constraints.
 */

export const ToolSafety = {
    validate(toolDef, args) {
        const constraints = toolDef.safety_constraints || [];

        for (const rule of constraints) {
            // Constraint: "no external calls"
            if (rule.includes("no external calls")) {
                // Heuristic check for URLs in args (very basic)
                if (JSON.stringify(args).includes("http")) {
                    return { safe: false, reason: "External call detected but forbidden by constraint." };
                }
            }

            // Constraint: "read only"
            if (rule.includes("read only")) {
                // Cannot enforce easily without deep inspection, 
                // but we block known write keywords if they appear in 'action' or 'mode' args
                if (JSON.stringify(args).toLowerCase().includes("write") || JSON.stringify(args).toLowerCase().includes("delete")) {
                    return { safe: false, reason: "Write operation detected in read-only tool." };
                }
            }
        }

        return { safe: true };
    }
};
