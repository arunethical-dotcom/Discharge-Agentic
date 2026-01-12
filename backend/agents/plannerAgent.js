/**
 * plannerAgent.js
 * Specialist wrapper for planning.
 */

import { AgentFactory } from './agentFactory.js';

export const getPlanner = async () => await AgentFactory.createAgent('planner');
