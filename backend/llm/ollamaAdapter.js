/**
 * ollamaAdapter.js
 * Local LLM Adapter for Ollama (Mistral 7B)
 * Replace all cloud AI calls with this local interface.
 */

const OLLAMA_BASE_URL = 'http://127.0.0.1:11434';
const DEFAULT_MODEL = 'mistral:latest';

/**
 * verifyOllama
 * Checks if Ollama is reachable and the model is loaded.
 */
export async function verifyOllama() {
    try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
        if (!response.ok) throw new Error('Ollama service not responding');
        const data = await response.json();
        const models = data.models || [];
        const hasModel = models.some(m => m.name.includes(DEFAULT_MODEL));

        if (!hasModel) {
            console.warn(`⚠️ [Ollama] Warning: Model '${DEFAULT_MODEL}' not found. Please run 'ollama pull ${DEFAULT_MODEL}'`);
        }

        console.log(`✅ [Ollama] Local LLM Service Verified (${DEFAULT_MODEL})`);
        return true;
    } catch (error) {
        console.error(`❌ [Ollama] Fatal Error: Ollama is not running at ${OLLAMA_BASE_URL}`);
        return false;
    }
}

/**
 * Standardized LLM call function with size logging and streaming guards.
 */
export async function callLLM(prompt, options = {}) {
    const {
        temperature = 0.7,
        model = DEFAULT_MODEL,
        systemPrompt = null,
        jsonMode = false,
        maxTokens = 2000,
        retries = 3
    } = options;

    // Enforce Local Only Mode
    if (process.env.LLM_MODE === 'local_only' && (model.includes('gemini') || model.includes('gpt'))) {
        throw new Error("STRICT POLICY VIOLATION: Cloud model requested in local_only mode.");
    }

    // 1. HARD LIMIT CHECK (Fail fast before network call)
    // Mistral 7B really struggles above 16k chars context on low-end hardware
    if (prompt.length > 25000) {
        throw new Error(`PROMPT_TOO_LARGE: Request rejected (${prompt.length} chars). Limit is 25000.`);
    }

    const payload = {
        model: model,
        prompt: prompt,
        stream: true,
        options: {
            temperature: temperature,
            num_predict: maxTokens,
            num_ctx: 8192 // Ensure Ollama allocates enough context
        }
    };

    if (systemPrompt) payload.system = systemPrompt;
    if (jsonMode) payload.format = 'json';

    const approxTokens = Math.ceil(prompt.length / 4);
    console.log(`[Ollama] Request Size: ${prompt.length} chars (~${approxTokens} tokens)`);

    let lastError;
    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            console.log(`🧠 [Local LLM] Attempt ${attempt}/${retries} | ${model}`);

            const controller = new AbortController();
            // EXTENDED TIMEOUT: 20 minutes total allowed for very slow generations
            const timeoutId = setTimeout(() => controller.abort(), 1200000);

            // Fetch with custom keepalive to prevent socket hangup
            const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Connection': 'keep-alive'
                },
                body: JSON.stringify(payload),
                signal: controller.signal,
                // Undici specific options if running on Node 18+ custom fetch
                // This 'duplex' option is important for some node fetch implementations with streaming
                duplex: 'half'
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Ollama Error: ${response.status} - ${errorText}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let fullContent = '';
            let buffer = '';

            // RELAXED STALL GUARD: Wait up to 90s for the VERY FIRST chunk.
            // Local inference startup time can be slow (swapping model to VRAM).
            let lastChunkTime = Date.now();
            let firstChunkReceived = false;
            const STALL_THRESHOLD_INITIAL = 90000; // 90s
            const STALL_THRESHOLD_STREAMING = 45000; // 45s

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const now = Date.now();
                const stallLimit = firstChunkReceived ? STALL_THRESHOLD_STREAMING : STALL_THRESHOLD_INITIAL;

                if (now - lastChunkTime > stallLimit) {
                    throw new Error(`STREAM_STALL: No data received for ${stallLimit / 1000}s`);
                }

                lastChunkTime = now;
                firstChunkReceived = true;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (!line.trim()) continue;
                    try {
                        const json = JSON.parse(line);
                        if (json.response) fullContent += json.response;
                        if (json.done) break;
                    } catch (e) { }
                }
            }

            return fullContent.trim();

        } catch (error) {
            lastError = error;
            console.warn(`⚠️ [Local LLM] Attempt ${attempt} failed: ${error.message}`);

            // Critical hardware stall: wait longer
            const delay = (error.message.includes('STALL') || error.message.includes('timeout'))
                ? 15000
                : attempt * 3000;

            if (attempt < retries) await new Promise(r => setTimeout(r, delay));
        }
    }

    throw new Error(`Local LLM Failed: ${lastError.message}`);
}

/**
 * Fast Summarization for massive inputs
 */
export async function fastSummarize(text) {
    console.log(`[Ollama] Triggering FAST SUMMARIZE for massive input (${text.length} chars)`);
    const prompt = `Condense the following medical notes into the most critical 10 facts. Keep clinical accuracy.\n\nNOTES:\n${text.substring(0, 15000)}`;

    return await callLLM(prompt, {
        temperature: 0.1,
        maxTokens: 500,
        systemPrompt: "You are a medical data condenser. Extract only critical clinical facts. Be concise."
    });
}

/**
 * embed
 * Generates embeddings via Ollama.
 */
export async function embed(text, model = DEFAULT_MODEL) {
    const payload = { model: model, prompt: text };

    try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/embeddings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(300000) // 5 min
        });

        if (!response.ok) throw new Error(`Ollama Embedding Error: ${response.status}`);
        const data = await response.json();
        return data.embedding;
    } catch (error) {
        console.error('❌ [Local LLM] Embedding Failed:', error.message);
        return null;
    }
}


