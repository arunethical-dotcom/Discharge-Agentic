/**
 * researchAgent.js
 * Specialist wrapper for research.
 */

import { AgentFactory } from './agentFactory.js';

export const getResearcher = async () => await AgentFactory.createAgent('research');
