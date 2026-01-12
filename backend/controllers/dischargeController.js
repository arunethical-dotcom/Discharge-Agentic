/**
 * Discharge Controller
 * Handles the logic for processing discharge notes using the Local LLM Agent.
 */

import dotenv from 'dotenv';
import agentCore from '../services/AgentCore.js';

// Load environment variables
dotenv.config();

/**
 * POST /api/simplify-discharge
 * Receives discharge notes and returns simplified, structured response
 */
export async function simplifyDischargeNotes(req, res) {
  try {
    // LLM Service checks are now handled at the adapter/agent level


    // Get discharge notes from request body
    const { dischargeNotes } = req.body;

    // Validate input
    if (!dischargeNotes || typeof dischargeNotes !== 'string' || dischargeNotes.trim().length === 0) {
      return res.status(400).json({
        error: 'Invalid input',
        message: 'Discharge notes are required and must be a non-empty string.'
      });
    }

    console.log('📝 Processing discharge notes via AgentCore...');

    // Call AgentCore instead of direct Gemini call
    const simplifiedData = await agentCore.run({
      message: dischargeNotes,
      mode: 'discharge'
    });

    // Validate structure
    if (!simplifiedData.summary || !simplifiedData.carePlan || !simplifiedData.medications) {
      return res.status(500).json({
        error: 'Processing error',
        message: 'AI response missing required fields. Please try again.'
      });
    }

    console.log('✅ Successfully processed discharge notes');

    // Return structured response
    res.json({
      success: true,
      data: simplifiedData,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error processing discharge notes:', error);
    res.status(500).json({
      error: 'Processing error',
      details: error.message || 'An unexpected error occurred during simplification',
      fullError: error.message
    });
  }
}