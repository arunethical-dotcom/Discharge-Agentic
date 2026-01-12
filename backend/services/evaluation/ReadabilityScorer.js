/**
 * ReadabilityScorer.js
 * Evaluates text readability using Flesch-Kincaid Grade Level.
 */

class ReadabilityScorer {

    calculate(text) {
        if (!text) return { gradeLevel: 0, score: 0 };

        const sentences = text.split(/[.!?]+/).filter(Boolean).length;
        const words = text.split(/\s+/).filter(Boolean).length;
        const syllables = this.countSyllables(text);

        if (sentences === 0 || words === 0) return { gradeLevel: 0, score: 0 };

        // Flesch-Kincaid Grade Level Formula
        // 0.39 * (words / sentences) + 11.8 * (syllables / words) - 15.59
        const gradeLevel = (0.39 * (words / sentences)) + (11.8 * (syllables / words)) - 15.59;

        // Flesch Reading Ease
        // 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words)
        const readingEase = 206.835 - (1.015 * (words / sentences)) - (84.6 * (syllables / words));

        return {
            gradeLevel: Math.max(0, parseFloat(gradeLevel.toFixed(1))),
            readingEase: Math.max(0, parseFloat(readingEase.toFixed(1))),
            metrics: { sentences, words, syllables }
        };
    }

    countSyllables(text) {
        let count = 0;
        const words = text.toLowerCase().split(/\s+/);

        words.forEach(word => {
            word = word.replace(/[^a-z]/g, '');
            if (word.length <= 3) {
                count += 1;
                return;
            }

            word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
            word = word.replace(/^y/, '');

            const matches = word.match(/[aeiouy]{1,2}/g);
            count += matches ? matches.length : 1;
        });

        return count;
    }
}

export default new ReadabilityScorer();
