/**
 * ChaosInjector.js
 * The agent of chaos.
 * Injects failures into the system components to verify resilience.
 */

class ChaosInjector {
    constructor() {
        this.config = {
            latencyChance: 0.3, // 30% chance of lag
            errorChance: 0.1,   // 10% chance of tool failure
            offlineMode: false  // Toggle to simulate total network loss
        };
    }

    configure(config) {
        this.config = { ...this.config, ...config };
        console.log('[ChaosInjector] Configuration updated:', this.config);
    }

    /**
     * Wraps an async function with chaos
     */
    async inject(fn, contextName = 'Unknown') {
        if (this.config.offlineMode) {
            console.warn(`[ChaosInjector] 🛑 BLOCKED ${contextName}: Offline Mode Active`);
            throw new Error('Network Error: Offline');
        }

        if (Math.random() < this.config.latencyChance) {
            const delay = Math.floor(Math.random() * 2000) + 500;
            console.warn(`[ChaosInjector] 🐢 LATENCY injected into ${contextName}: ${delay}ms`);
            await new Promise(r => setTimeout(r, delay));
        }

        if (Math.random() < this.config.errorChance) {
            console.error(`[ChaosInjector] 💥 FAILURE injected into ${contextName}`);
            throw new Error(`Simulated Crash in ${contextName}`);
        }

        return await fn();
    }
}

export default new ChaosInjector();
