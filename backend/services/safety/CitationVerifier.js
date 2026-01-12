/**
 * CitationVerifier.js
 * Validates medical sources and filters out unapproved content.
 */
class CitationVerifier {
    constructor() {
        this.trustedDomains = [
            'cdc.gov', 'nih.gov', 'medlineplus.gov', 'mayoclinic.org',
            'who.int', 'fda.gov', 'nhs.uk'
        ];
    }

    async verify(citations) {
        console.log(`[CitationVerifier] Verifying ${citations?.length || 0} citations...`);
        if (!citations || !Array.isArray(citations)) return { valid: [], invalid: [] };

        const valid = [];
        const invalid = [];

        for (const citation of citations) {
            const isTrusted = this.trustedDomains.some(domain =>
                citation.url?.toLowerCase().includes(domain)
            );

            if (isTrusted) {
                valid.push(citation);
            } else {
                invalid.push({ ...citation, reason: 'Source domain not in trusted list' });
            }
        }

        return { valid, invalid };
    }
}

export default new CitationVerifier();
