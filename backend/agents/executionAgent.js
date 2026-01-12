/**
 * executionAgent.js
 * Specialist wrapper for execution.
 */

import { AgentFactory } from './agentFactory.js';

export const getExecutor = async () => await AgentFactory.createAgent('execution');
