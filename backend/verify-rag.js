/**
 * RAG Verification Script
 * Directly tests the ragService indexing and AgentCore integration.
 */
import agentCore from './services/AgentCore.js';
import ragService from './services/ragService.js';
import fs from 'fs';
import path from 'path';

async function runVerification() {
    console.log('🚀 Phase 3: RAG Verification Start');

    // 1. Test ragService.indexDocument (Manual Verification already done via reindex script)
    // We assume reindex_db.js has been run.

    // 2. Verify vectorDb.json exists
    const dbPath = path.join(process.cwd(), 'vectorDb.json');
    let dbSize = 0;
    if (fs.existsSync(dbPath)) {
        console.log('✅ vectorDb.json found.');
        const db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
        dbSize = db.length;
        console.log(`   Internal DB size: ${dbSize} chunks.`);
    } else {
        console.error('❌ vectorDb.json NOT found! Run reindex_db.js first.');
        return;
    }

    // 3. Test Retrieval via AgentCore (Patient Isolation)

    // Test A: John Doe (Should find Amoxicillin)
    console.log('\n--- Test A: Query for "John Doe" ---');
    const resJohn = await agentCore.run({ message: "What medication was John Doe prescribed?", mode: 'chat' });
    console.log('[Result] Content:', resJohn.content);
    if (resJohn.content.toLowerCase().includes('amoxicillin')) {
        console.log('✅ PASSED: Retrieved John Doe\'s med (Amoxicillin).');
    } else {
        console.warn('⚠️ FAILED: Did NOT retrieve Amoxicillin for John Doe.');
    }

    // Test B: Ramesh Kumar (Should find Dolo, NOT Amoxicillin)
    console.log('\n--- Test B: Query for "Ramesh Kumar" ---');
    const resRamesh = await agentCore.run({ message: "What medication is Ramesh Kumar taking?", mode: 'chat' });
    console.log('[Result] Content:', resRamesh.content);
    if (resRamesh.content.toLowerCase().includes('dolo') && !resRamesh.content.toLowerCase().includes('amoxicillin')) {
        console.log('✅ PASSED: Retrieved Ramesh\'s med (Dolo) and EXCLUDED John\'s med.');
    } else {
        console.warn('⚠️ FAILED: Patient isolation check failed for Ramesh Kumar.');
    }

    // Test C: Mixed/Confusion check
    console.log('\n--- Test C: Query for "Ramesh Kumar" about "Amoxicillin" (Should NOT find it) ---');
    const resConfused = await agentCore.run({ message: "Did Ramesh Kumar take Amoxicillin?", mode: 'chat' });
    console.log('[Result] Content:', resConfused.content);
    // Ideally LLM should say "No" or "Not mentioned", based on retrieved context which should only be Ramesh's.
    // The context retrieval itself should be checked in logs.
}

runVerification().catch(err => {
    console.error('❌ Verification Failed:', err);
});
