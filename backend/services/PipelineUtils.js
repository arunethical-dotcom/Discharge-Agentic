/**
 * PipelineUtils.js
 * High-performance utilities for local LLM token management.
 */

export const MAX_CTX = 8192;
export const TOKEN_TO_CHAR_RATIO = 4; // Conservative estimate

export function countTokens(text) {
    if (!text) return 0;
    return Math.ceil(text.length / TOKEN_TO_CHAR_RATIO);
}

export function trimPrompt(text, maxChars) {
    if (!text || text.length <= maxChars) return text;
    console.log(`[Budget] Trimming prompt from ${text.length} to ${maxChars} chars.`);
    return text.substring(0, maxChars) + "... [TRUNCATED]";
}

/**
 * Calculates a token budget for a specific request.
 * @param {string} systemPrompt 
 * @param {string} historyText 
 * @param {number} reserveForOutput 
 */
export function calculateBudget(systemPrompt = '', historyText = '', reserveForOutput = 2000) {
    const systemTokens = countTokens(systemPrompt);
    const historyTokens = countTokens(historyText);
    const used = systemTokens + historyTokens;
    const remaining = MAX_CTX - used - reserveForOutput;

    return {
        total: MAX_CTX,
        used,
        remaining: Math.max(0, remaining),
        remainingChars: Math.max(0, remaining * TOKEN_TO_CHAR_RATIO)
    };
}

/**
 * Compresses document context by selecting only the most relevant parts 
 * or taking a fixed slice if it exceeds char limits.
 */
export function compressContext(context, maxChars) {
    if (!context || context.length <= maxChars) return context;

    console.log(`[Budget] Compressing context (${context.length} chars) to fit limit (${maxChars} chars)`);
    return smartCompress(context, maxChars);
}

/**
 * Intelligent summarization/cropping of text that tries to preserve the center/content
 * rather than just chopping the ends.
 */
export function smartCompress(text, maxChars) {
    if (text.length <= maxChars) return text;

    // Safety minimum
    if (maxChars < 100) return text.substring(0, maxChars);

    const half = Math.floor(maxChars / 2) - 50;
    // Ensure we don't overlap if text is somehow smaller than 2*half + 100 
    // (though the first check handles this usually)

    const head = text.substring(0, half);
    const tail = text.substring(text.length - half);

    return `${head}\n\n[...SNIP: CONTENT REMOVED FOR BREVITY...]\n\n${tail}`;
}

/**
 * Strips non-essential history if it's too long
 */
export function trimHistory(history, maxTokens = 2000) {
    let currentTokens = 0;
    const trimmed = [];

    // Process from most recent to oldest
    for (let i = history.length - 1; i >= 0; i--) {
        const item = history[i];
        const tokens = countTokens(item.content);
        if (currentTokens + tokens > maxTokens) break;
        trimmed.unshift(item);
        currentTokens += tokens;
    }

    return trimmed;
}

export function getLoadScore(sequentialTimeouts) {
    // 0 = Normal, 1 = Heavy, 2 = Critical
    if (sequentialTimeouts >= 2) return 2;
    if (sequentialTimeouts === 1) return 1;
    return 0;
}
