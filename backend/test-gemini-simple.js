/**
 * Simple test script to verify Gemini API is working
 * Run: node test-gemini-simple.js
 */

import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

async function testGemini() {
  try {
    console.log('🧪 Testing Gemini API...\n');

    // Check API key
    if (!process.env.GEMINI_API_KEY) {
      console.error('❌ ERROR: GEMINI_API_KEY not found in .env file');
      console.log('💡 Solution: Add GEMINI_API_KEY=your-key-here to backend/.env');
      process.exit(1);
    }

    console.log('✅ API Key found');
    console.log(`📋 Model: ${process.env.GEMINI_MODEL || 'gemini-1.5-flash'}\n`);

    // Initialize Gemini
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-2.5-flash'
    });

    // Test simple text
    console.log('📤 Sending test message...');
    const result = await model.generateContent('Say "Hello" in one word.');
    const response = await result.response.text();

    console.log('✅ SUCCESS!');
    console.log(`📥 Response: ${response}\n`);
    console.log('🎉 Gemini API is working correctly!');

  } catch (error) {
    console.error('\n❌ ERROR:', error.message);

    if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('401')) {
      console.error('\n💡 Solution: Your API key is invalid. Get a new one from:');
      console.error('   https://makersuite.google.com/app/apikey');
    } else if (error.message?.includes('QUOTA') || error.message?.includes('429')) {
      console.error('\n💡 Solution: API quota exceeded. Wait a bit and try again.');
    } else {
      console.error('\n💡 Check:');
      console.error('   1. Your .env file has GEMINI_API_KEY set');
      console.error('   2. The API key is valid');
      console.error('   3. You have internet connection');
      console.error('\nFull error:', error);
    }

    process.exit(1);
  }
}

testGemini();


