import agentCore from './services/AgentCore.js';
import fs from 'fs';

async function run() {
    try {
        console.log('Starting verification...');
        const result = await agentCore.run({
            message: "Remember: Testing memory",
            sessionId: "test-123"
        });
        console.log('Success!');
    } catch (e) {
        fs.writeFileSync('error_log.txt', e.stack);
        process.exit(1);
    }
}
run();
