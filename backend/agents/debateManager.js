/**
 * debateManager.js
 * Orchestrates multi-turn arguments between agents.
 */

export const DebateManager = {
    async conductDebate(agentA, agentB, topic, turns = 2) {
        console.log(`⚔️ [Debate] Starting: ${agentA.name} vs ${agentB.name} on "${topic.substring(0, 30)}..."`);

        let transcript = `TOPIC: ${topic}\n`;
        let lastArgument = topic;

        for (let i = 0; i < turns; i++) {
            // Agent A speaks
            const responseA = await agentA.chat(`Critique/Argue against this: "${lastArgument}"`, transcript);
            transcript += `\n${agentA.name}: ${responseA}\n`;
            lastArgument = responseA;
            console.log(`🗣️ [${agentA.name}] ${responseA.substring(0, 50)}...`);

            // Agent B speaks
            const responseB = await agentB.chat(`Critique/Argue against this: "${lastArgument}"`, transcript);
            transcript += `\n${agentB.name}: ${responseB}\n`;
            lastArgument = responseB;
            console.log(`🗣️ [${agentB.name}] ${responseB.substring(0, 50)}...`);
        }

        return transcript;
    }
};
