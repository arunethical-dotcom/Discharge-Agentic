/**
 * SyncManager.js
 * Background worker that flushes the Offline queues to the real world (Adapters).
 */
import offlineStore from './OfflineStore.js';

class SyncManager {
    constructor() {
        this.isOnline = true; // Simulating connection state
        this.adapters = new Map(); // Registered adapters
    }

    registerAdapter(type, adapter) {
        this.adapters.set(type, adapter);
    }

    setConnectionState(isOnline) {
        this.isOnline = isOnline;
        console.log(`[SyncManager] Network is now: ${isOnline ? 'ONLINE' : 'OFFLINE'}`);
        if (isOnline) {
            this.sync();
        }
    }

    /**
     * Flushes the queue
     */
    async sync() {
        if (!this.isOnline) {
            console.log('[SyncManager] Cannot sync: Offline.');
            return;
        }

        const pending = offlineStore.getPendingItems();
        if (pending.length === 0) return;

        console.log(`[SyncManager] Syncing ${pending.length} items...`);

        for (const item of pending) {
            const adapter = this.adapters.get(item.adapterType);
            if (!adapter) {
                console.error(`[SyncManager] No adapter found for type: ${item.adapterType}`);
                offlineStore.updateStatus(item.id, 'failed', 'No adapter');
                continue;
            }

            try {
                // Execute the action via the adapter
                await adapter.send(item.recipient, item.content, item.metadata);
                offlineStore.updateStatus(item.id, 'success');
                console.log(`[SyncManager] Synced item ${item.id} via ${item.adapterType}`);
            } catch (error) {
                console.error(`[SyncManager] Failed to sync item ${item.id}:`, error.message);
                offlineStore.updateStatus(item.id, 'failed', error.message); // Simple fail, could implement retry logic
            }
        }
    }
}

export default new SyncManager();
