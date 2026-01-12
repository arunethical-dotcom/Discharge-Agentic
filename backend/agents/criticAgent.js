/**
 * criticAgent.js
 * Specialist wrapper for criticism.
 */

import { AgentFactory } from './agentFactory.js';

export const getCritic = async () => await AgentFactory.createAgent('critic');
