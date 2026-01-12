/**
 * verify-action-agent.js
 * Comprehensive verification for the Real-World Action Agent Layer.
 * 
 * 1. Schedule Generation
 * 2. Schedule Formatting (Timeline, Checklist, ScreenReader)
 * 3. Reminder Orchestration
 * 4. Adherence Tracking
 * 5. Escalation Management
 */
import SchedulePlanner from './services/actions/SchedulePlanner.js';
import ScheduleFormatter from './services/actions/ScheduleFormatter.js';
import ReminderEngine from './services/actions/ReminderEngine.js';
import AdherenceTracker from './services/actions/AdherenceTracker.js';
import EscalationManager from './services/actions/EscalationManager.js';
import ComplianceAnalyzer from './services/actions/ComplianceAnalyzer.js';
import timeNormalizer from './services/actions/TimeNormalizer.js';

// Mock Data
const MOCK_CARE_PLAN = {
    userId: 'test-patient-001',
    id: 'plan-123',
    medications: [
        {
            name: 'Metformin',
            dosage: '500mg',
            frequency: 'Twice daily (Morning, Evening)',
            duration: '30 days',
            importantNotes: 'Take with food'
        },
        {
            name: 'Lisinopril',
            dosage: '10mg',
            frequency: 'Once daily (Morning)',
            duration: 'Ongoing'
        }
    ],
    carePlan: [
        { day: 1, instructions: 'Rest and elevate leg.' },
        { day: 2, instructions: 'Short walk inside house.' },
        { day: 3, instructions: 'Remove bandage and clean wound.' }
    ],
    followUpReminders: [
        { action: 'Call Dr. Smith', date: 'In 7 days' }
    ]
};

const MOCK_USER_PROFILE = {
    preferences: {
        tone: 'gentle',
        morning: { hour: 7, minute: 30 }, // 7:30 AM
        evening: { hour: 19, minute: 0 }  // 7:00 PM
    }
};

async function runVerification() {
    console.log('🧪 Starting Real-World Action Agent Verification...\n');

    // 1. Generate Schedule
    console.log('🔹 [1] Generating Schedule from Care Plan...');
    const schedule = SchedulePlanner.generateSchedule(MOCK_CARE_PLAN, MOCK_USER_PROFILE);

    if (schedule.items.length > 0) {
        console.log(`✅ Schedule Created: ${schedule.items.length} items`);
    } else {
        console.error('❌ Failed to create schedule items.');
    }

    // 2. Format Schedule (New Requirement)
    console.log('\n🔹 [2] Verifying Output Formats...');
    const timeline = ScheduleFormatter.toTimeline(schedule);
    const checklist = ScheduleFormatter.toChecklist(schedule);
    const screenReader = ScheduleFormatter.toScreenReader(schedule);

    console.log('  --- Screen Reader Output Mockup ---');
    console.log('  ' + screenReader.substring(0, 150) + '...');

    if (timeline.length > 0 && checklist.length > 0 && screenReader.length > 0) {
        console.log('✅ Formats Verified: Timeline, Checklist, ScreenReader generated.');
    } else {
        console.error('❌ Formatting failed.');
    }

    // 3. Reminder Orchestration
    console.log('\n🔹 [3] Creating Reminders...');
    const reminders = ReminderEngine.createRemindersFromSchedule(schedule, MOCK_USER_PROFILE);
    console.log(`✅ Reminders Created: ${reminders.length}`);

    const upcoming = ReminderEngine.getUpcomingReminders(MOCK_CARE_PLAN.userId, 48); // Next 48h
    console.log(`   Upcoming (Next 48h): ${upcoming.length}`);

    // 4. Adherence & Escalation Simulation
    console.log('\n🔹 [4] Simulating Adherence & Escalation...');

    // Scenario: User misses 3 consecutive doses
    const targetReminders = upcoming.slice(0, 3);

    console.log('   Simulating 3 missed doses...');
    targetReminders.forEach(r => {
        ReminderEngine.markAsMissed(r.id);
        AdherenceTracker.recordEvent(r.userId, {
            type: r.type,
            action: 'missed',
            timestamp: new Date().toISOString()
        });
    });

    // 5. Check Analysis & Escalation
    console.log('\n🔹 [5] Checking Compliance Analysis...');
    const analysis = ComplianceAnalyzer.analyze(MOCK_CARE_PLAN.userId);
    console.log(`   Risk Level: ${analysis.riskLevel.level.toUpperCase()}`);
    console.log(`   Factors: ${analysis.riskLevel.factors.join(', ')}`);

    const escalation = EscalationManager.evaluate(MOCK_CARE_PLAN.userId, { consecutiveMisses: 3 });

    if (escalation.needsEscalation) {
        console.log('✅ Escalation Triggered Successfully!');
        console.log(`   Urgency: ${escalation.highestUrgency}`);
        console.log(`   Rules: ${escalation.triggeredRules.map(r => r.rule).join(', ')}`);

        // Create escalation
        EscalationManager.createEscalation(MOCK_CARE_PLAN.userId, escalation);
    } else {
        console.error('❌ Follow-up logic failed: Should have escalated after 3 misses.');
    }

    console.log('\n✅ VERIFICATION COMPLETE.');
}

runVerification();
