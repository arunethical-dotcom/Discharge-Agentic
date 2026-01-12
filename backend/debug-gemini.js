import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

console.log('API KEY Length:', process.env.GEMINI_API_KEY?.length || 'MISSING');

try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    console.log('GoogleGenerativeAI instance created');
} catch (e) {
    console.error('FAILED to create GoogleGenerativeAI:', e.message);
}
