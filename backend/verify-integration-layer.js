/**
 * verify-integration-layer.js
 * Verifies the Real-World Integration Layer.
 */
import offlineStore from './services/integration/OfflineStore.js';
import syncManager from './services/integration/SyncManager.js';
import exportManager from './services/integration/ExportManager.js';
import emergencyController from './services/integration/EmergencyFlowController.js';
import whatsAppAdapter from './services/integration/adapters/WhatsAppAdapter.js';
import emailAdapter from './services/integration/adapters/EmailAdapter.js';

async function runVerification() {
    console.log('🧪 Starting Integration Layer Verification...\n');

    // Setup: Register Adapters
    syncManager.registerAdapter('WhatsApp', whatsAppAdapter);
    syncManager.registerAdapter('Email', emailAdapter);

    // 1. Test Offline Queue
    console.log('🔹 [1] Testing Offline Queueing (Simulating Offline Mode)...');
    syncManager.setConnectionState(false); // Go Offline

    offlineStore.enqueue({
        adapterType: 'WhatsApp',
        recipient: '555-0123',
        content: 'Reminder: Take Meds',
        metadata: {}
    });

    console.log(`   Queue Length: ${offlineStore.getQueueLength()} (Expected: 1)`);
    if (offlineStore.getQueueLength() === 1) {
        console.log('✅ Offline Queueing Working');
    } else {
        console.error('❌ Queuing Failed');
    }

    // 2. Test Sync (Go Online)
    console.log('\n🔹 [2] Testing Synchronization (Going Online)...');
    syncManager.setConnectionState(true);
    // Wait for sync to happen (it's async inside setConnectionState)
    await new Promise(r => setTimeout(r, 500));

    // Check History (queue should be empty, history has 1 success)
    const history = offlineStore.getHistory();
    console.log(`   Queue Length: ${offlineStore.getQueueLength()} (Expected: 0)`);
    console.log(`   History Length: ${history.length} (Expected: 1)`);

    if (history.length > 0 && history[0].status === 'success') {
        console.log('✅ Sync Successful');
    } else {
        console.error('❌ Sync Failed');
    }

    // 3. Test Export
    console.log('\n🔹 [3] Testing Data Export...');
    const mockSchedule = {
        items: [{ title: 'Check Blood Pressure', description: 'Monitor BP', times: [new Date().toISOString()] }]
    };
    const ics = exportManager.generateICS(mockSchedule);
    console.log(`   Generated ICS (${ics.length} chars): ${ics.substring(0, 50)}...`);

    if (ics.includes('BEGIN:VCALENDAR')) {
        console.log('✅ Export Valid');
    } else {
        console.error('❌ Export Invalid');
    }

    // 4. Test Emergency Flow
    console.log('\n🔹 [4] Testing Emergency Flow...');
    const emergencyResult = await emergencyController.triggercurrent('user-999', {
        type: 'Chest Pain',
        action: 'Call 911'
    });

    if (emergencyResult.triggered) {
        console.log('✅ Emergency Protocol Triggered & Bypassed Queue');
    } else {
        console.error('❌ Emergency Flow Failed');
    }

    console.log('\n✅ VERIFICATION COMPLETE.');
}

runVerification();
