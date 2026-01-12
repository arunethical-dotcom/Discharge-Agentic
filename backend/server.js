/**
 * Discharge AI Agent - Backend Server
 * 
 * This server receives discharge notes from the frontend,
 * processes them using the Gemini API, and returns structured JSON responses.
 */

import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';
import { simplifyDischargeNotes } from './controllers/dischargeController.js';

import multer from 'multer';
import { handleChat, handleUpload, handleQuery } from './controllers/chatController.js';

import { verifyOllama } from './llm/ollamaAdapter.js';

// Load environment variables
dotenv.config();

// Enforce Local-Only Policy
if (process.env.LLM_MODE === 'local_only') {
  console.log('🛡️ [Security] Local-Only LLM Mode Enforced.');
}

const app = express();
const PORT = process.env.PORT || 5000;

// Configure Multer for file uploads (store in memory for immediate processing)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 } // Limit file size to 5MB
});

// Middleware
app.use(cors()); // Enable CORS for frontend

// URL-encoded parser for FormData text fields (needed for multer to parse text fields from FormData)
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// JSON parser only for specific endpoints that don't use FormData
app.use('/api/chat', bodyParser.json({ limit: '10mb' }));
app.use('/api/simplify-discharge', bodyParser.json({ limit: '10mb' }));
// Note: /api/query and /api/upload use multer which handles FormData (file + text fields)

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Discharge AI Agent API is running (Local-Only Mode)' });
});


// Legacy endpoint: Simplify discharge notes
app.post('/api/simplify-discharge', simplifyDischargeNotes);

// Chat endpoints
app.post('/api/chat', handleChat); // Text-only chat
app.post('/api/upload', upload.single('file'), handleUpload); // Legacy: file upload only
app.post('/api/query', upload.single('file'), handleQuery); // Unified: file + message together

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// 404 handler
app.use((req, res) => {
  console.log(`⚠️ 404 Not Found: ${req.method} ${req.url}`);
  res.status(404).json({
    error: 'Endpoint not found',
    method: req.method,
    path: req.url,
    hint: 'Check if the API_URL in your frontend matches the backend base URL (usually http://localhost:5000)'
  });
});

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);

  // Verify Ollama connectivity in Local-Only Mode
  if (process.env.LLM_MODE === 'local_only') {
    const isOllamaUp = await verifyOllama();
    if (!isOllamaUp) {
      console.error('❌ FATAL: Ollama is required for local-only mode but is unreachable.');
      // In production we might exit, but for dev we'll just log loudly
    }
  }

  console.log(`📋 API endpoints:`);
  console.log(`   - POST /api/query (unified: file + message)`);
  console.log(`   - POST /api/chat (text-only)`);
  console.log(`   - POST /api/upload (legacy: file only)`);
  console.log(`   - POST /api/simplify-discharge (legacy)`);
});


