/**
 * memoryAgent.js
 * Specialist wrapper for memory management.
 */

import { AgentFactory } from './agentFactory.js';

export const getMemoryAgent = async () => await AgentFactory.createAgent('memory');
