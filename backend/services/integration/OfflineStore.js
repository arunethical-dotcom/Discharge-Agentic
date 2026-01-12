/**
 * OfflineStore.js
 * Manages a local queue of actions to ensure nothing is lost when offline.
 * In a real app, this would use SQLite or IndexedDB. Here, it's an in-memory simulation with persistence hooks.
 */

class OfflineStore {
    constructor() {
        this.queue = [];
        this.history = []; // Keep a log of processed items
    }

    /**
     * Adds an action to the queue
     */
    enqueue(action) {
        const item = {
            id: `act-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
            timestamp: new Date().toISOString(),
            status: 'pending',
            retryCount: 0,
            ...action
        };
        this.queue.push(item);
        console.log(`[OfflineStore] Enqueued action: ${item.type} (${item.id})`);
        return item;
    }

    /**
     * Retrieves pending items
     */
    getPendingItems() {
        return this.queue.filter(i => i.status === 'pending');
    }

    /**
     * Marks an item as processed/failed
     */
    updateStatus(id, status, error = null) {
        const index = this.queue.findIndex(i => i.id === id);
        if (index !== -1) {
            this.queue[index].status = status;
            if (error) this.queue[index].error = error;

            if (status === 'success') {
                // Move to history to keep queue clean
                this.history.push(this.queue[index]);
                this.queue.splice(index, 1);
            }
        }
    }

    getHistory() {
        return this.history;
    }

    getQueueLength() {
        return this.queue.length;
    }
}

export default new OfflineStore();
