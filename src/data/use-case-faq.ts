/**
 * The FAQ shape shared by all three use-case families (resize, compress, EXIF).
 *
 * Lives in its own file rather than in one of the use-case data files so none of
 * them has to import from a sibling — `compress-use-cases.ts` reaching into
 * `resize-use-cases.ts` for a type would imply a relationship that does not
 * exist.
 *
 * Rendered twice by src/pages/[slug].astro: once as the visible <details>
 * accordion, once as FAQPage JSON-LD. Because both come from this one array,
 * the structured data cannot drift from the on-page text — which Google
 * requires for rich results.
 */
export interface UseCaseFaq {
	/** The question as a searcher would phrase it. */
	question: string;
	/** A complete, factual answer. Plain text; no markup. */
	answer: string;
}
