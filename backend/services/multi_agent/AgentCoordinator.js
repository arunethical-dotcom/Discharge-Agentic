/**
 * AgentCoordinator.js
 * The Team Lead.
 * Orchestrates the multi-agent workflow: Delegate -> Aggregate -> Resolve.
 */
import agentRegistry from './AgentRegistry.js';
import conflictResolver from './ConflictResolver.js';

// Import agents to ensure registration
import './agents/ClinicalInterpreterAgent.js';
import './agents/MedicationAgent.js';
import './agents/RiskMonitorAgent.js';
import './agents/EducationAgent.js';

class AgentCoordinator {

    async processRequest(userGoal, context) {
        console.log(`\n🤖 [AgentCoordinator] Received goal: "${userGoal}"`);

        // 1. DELEGATION (Static plan for now, could be dynamic LLM)
        const plan = [
            { agent: 'ClinicalInterpreter', task: 'parse_document', input: context.message },
            { agent: 'MedicationSpecialist', task: 'extract_regimen', input: context.message },
            { agent: 'RiskMonitor', task: 'check_safety', input: context.message },
            { agent: 'EducationSpecialist', task: 'simplify', input: context.message }
        ];

        // 2. PARALLEL EXECUTION
        console.log(`[AgentCoordinator] Delegating to ${plan.length} agents...`);
        const promises = plan.map(async step => {
            const agent = agentRegistry.getAgent(step.agent);
            if (!agent) {
                console.warn(`[Coordinator] Agent ${step.agent} not found!`);
                return null;
            }
            try {
                const result = await agent.execute({ type: step.task, inputData: step.input }, context);
                return { agent: step.agent, ...result };
            } catch (e) {
                console.error(`[Coordinator] Agent ${step.agent} failed:`, e.message);
                return { agent: step.agent, status: 'error', error: e.message };
            }
        });

        const results = await Promise.all(promises);

        // 3. AGGREGATION & CONFLICT RESOLUTION
        const successfulResults = results.filter(r => r && r.status === 'success');

        // Aggregated Knowledge Base
        const unifiedKnowledge = {
            medications: [],
            risks: [],
            simplifiedInstructions: []
        };

        successfulResults.forEach(res => {
            if (res.agent === 'MedicationSpecialist') unifiedKnowledge.medications.push(...res.output.medications);
            if (res.agent === 'RiskMonitor') unifiedKnowledge.risks.push(...res.output.risks);
            if (res.agent === 'EducationSpecialist') unifiedKnowledge.simplifiedInstructions.push(res.output.simplifiedText);
        });

        console.log(`[AgentCoordinator] Aggregation complete. Found ${unifiedKnowledge.medications.length} meds, ${unifiedKnowledge.risks.length} risks.`);

        return {
            status: 'success',
            unifiedResponse: unifiedKnowledge,
            agentTrace: successfulResults
        };
    }
}

export default new AgentCoordinator();
