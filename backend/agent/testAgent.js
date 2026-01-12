/**
 * testAgent.js
 * Verification script for the Autonomous Agent Core.
 */

import { AgentController } from './controller.js';

async function testSimulation() {
    const agent = new AgentController();

    // Scenario: Agent needs to remember something then use it.
    // This tests: Reasoning -> Tool Use (Save) -> Tool Use (Search) -> Final Answer
    const goal = "My favorite color is Blue. Save this to memory. Then, confirm what my favorite color is by searching memory.";

    console.log("🚀 Starting Agent Simulation...");
    const result = await agent.run(goal);

    console.log("\n=================================");
    console.log("🏁 Final Result:", result);
    console.log("=================================");
}

testSimulation().catch(console.error);
