
import dotenv from 'dotenv';
dotenv.config();
console.log('CWD:', process.cwd());

console.log('HTTP_PROXY:', process.env.HTTP_PROXY);
console.log('HTTPS_PROXY:', process.env.HTTPS_PROXY);
console.log('NO_PROXY:', process.env.NO_PROXY);
console.log('llm_mode:', process.env.LLM_MODE);
