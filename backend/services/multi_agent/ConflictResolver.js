/**
 * ConflictResolver.js
 * Arbitrates disputes between agents.
 * Enforces Safety > Specialist > General hierarchy.
 */

class ConflictResolver {

    resolve(conflicts) {
        // conflicts = [{ source: 'MedicationAgent', value: 'Take with food' }, { source: 'DietAgent', value: 'Fasting' }]

        console.log(`[ConflictResolver] Resolving ${conflicts.length} items...`);

        // Priority Map
        const priority = {
            'RiskMonitor': 100, // Safety overrides all
            'MedicationSpecialist': 80,
            'ClinicalInterpreter': 70,
            'EducationSpecialist': 50,
            'UXVisualizer': 10
        };

        // Sort by priority desc
        const sorted = conflicts.sort((a, b) => {
            const pA = priority[a.source] || 0;
            const pB = priority[b.source] || 0;
            return pB - pA;
        });

        const winner = sorted[0];
        console.log(`[ConflictResolver] Winner: ${winner.source} (Priority: ${priority[winner.source]}) -> "${winner.value}"`);

        return {
            winner: winner,
            overridden: sorted.slice(1)
        };
    }
}

export default new ConflictResolver();
