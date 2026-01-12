/**
 * Accessibility Adapter
 * Modifies agent output to match user accessibility needs.
 */

class AccessibilityAdapter {
    /**
     * Adapts text content based on accessibility preferences
     */
    adapt(content, preferences) {
        if (!preferences) return content;

        let adapted = content;

        // Screen reader optimization: add more structural markers
        if (preferences.screenReaderOptimized) {
            adapted = this.applyScreenReaderOptimizations(adapted);
        }

        // Large font support: using markdown headers or bolding for emphasis
        if (preferences.largeFont) {
            adapted = this.applyVisualEmphasis(adapted);
        }

        // Prefer bullet points if specified or if content is dense
        if (preferences.format === 'bulletPoints') {
            adapted = this.convertToBulletPoints(adapted);
        }

        return adapted;
    }

    applyScreenReaderOptimizations(text) {
        // Add explicit section labels and role descriptions in markdown if possible
        // This is a simplified version
        return `[ACCESSIBILITY MODE ACTIVE]\n\n${text}\n\n[END OF MESSAGE]`;
    }

    applyVisualEmphasis(text) {
        // Convert plain paragraphs to larger headers where appropriate
        // Or just wrap key instructions in bold
        return text.split('\n').map(line => {
            if (line.length > 5 && line.length < 50 && !line.startsWith('#')) {
                return `### ${line}`; // Make small lines into headers
            }
            return line;
        }).join('\n');
    }

    convertToBulletPoints(text) {
        // Simple logic to split long sentences into bullets
        if (text.includes('1.') || text.includes('- ')) return text; // Already bulleted

        const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
        if (sentences.length > 3) {
            return sentences.map(s => `• ${s.trim()}`).join('\n');
        }
        return text;
    }
}

export default new AccessibilityAdapter();
