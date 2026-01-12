/**
 * verify-multi-agent.js
 * Verifies the multi-agent collaboration, delegation, and result aggregation.
 */
import agentCoordinator from './services/multi_agent/AgentCoordinator.js';
import conflictResolver from './services/multi_agent/ConflictResolver.js';

async function runVerification() {
    console.log('🧪 Starting Multi-Agent System Verification...\n');

    // 1. Test Conflict Resolution
    console.log('🔹 [1] Testing Conflict Resolver...');
    const conflicts = [
        { source: 'MedicationSpecialist', value: 'Take with food' },
        { source: 'RiskMonitor', value: 'Strictly nothing by mouth (Surgery Prep)' },
        { source: 'EducationSpecialist', value: 'Eat a good meal before taking' }
    ];

    const resolution = conflictResolver.resolve(conflicts);
    console.log(`   Conflict: Medication says "Food", Patient says "Surgey Prep"`);
    console.log(`   Winner: ${resolution.winner.source} -> "${resolution.winner.value}"`);
    console.log(`   (Expected: RiskMonitor should win due to priority 100)`);


    // 2. Test Full Coordination Flow
    console.log('\n🔹 [2] Testing Agent Coordination Flow...');
    const context = {
        message: "I was prescribed Metformin 500mg twice daily and Warfarin. Can I eat spinach? I also have a fever.",
        userId: 'test-user-mas'
    };

    const result = await agentCoordinator.processRequest("Analyze Discharge Plan", context);

    if (result.status === 'success') {
        console.log('✅ Coordination Successful');

        console.log('\n   --- Specialist Results ---');
        console.log(`   Medications Found: ${result.unifiedResponse.medications.length}`);
        result.unifiedResponse.medications.forEach(m => console.log(`     - ${m.name}: ${m.dosage}`));

        console.log(`   Risks Identified: ${result.unifiedResponse.risks.length}`);
        result.unifiedResponse.risks.forEach(r => console.log(`     - [${r.level}] ${r.type}`));

        console.log(`   Simplified Output: "${result.unifiedResponse.simplifiedInstructions[0].substring(0, 50)}..."`);

        // Verify Specific Logic
        const hasWarfarin = result.unifiedResponse.medications.some(m => m.name === 'Warfarin');
        const hasBleedingRisk = result.unifiedResponse.risks.some(r => r.type === 'Bleeding Risk');

        if (hasWarfarin && hasBleedingRisk) {
            console.log('✅ Logic Checked: Warfarin correctly triggered Bleeding Risk.');
        } else {
            console.error('❌ Logic Failed: Agent collaboration missed the Warfarin-Risk link.');
        }

    } else {
        console.error('❌ Coordination Failed:', result.error);
    }

    console.log('\n✅ VERIFICATION COMPLETE.');
}

runVerification();
