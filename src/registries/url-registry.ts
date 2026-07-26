/**
 * URL Registry — the live, canonical address for each intent.
 *
 * Single responsibility: map each Intent to exactly one canonical route on the
 * site, and record whether that route is already in Google's index so it can
 * never be silently re-pointed. This is the layer that makes the
 * one-search-intent = one-canonical-URL rule machine-checkable: a build pass
 * over this registry asserts (a) every intent has exactly one canonical URL,
 * (b) no two intents share a canonicalRoute, and (c) indexed routes are never
 * mutated. The class of bug the Phase 2 pilot hit (a second URL targeting an
 * already-indexed intent) becomes a build-time error instead of an SEO
 * accident deployed to production.
 *
 * Decoupling note: `intentId` is a string foreign key, not an imported struct —
 * the URL Registry depends on Intent only by identity, keeping the four
 * registries cycle-free.
 */

/**
 * One address binding for an intent. Field contract:
 *   - `intentId`       foreign key into the Intent Registry. Every intent maps
 *                      to exactly one URLRow here.
 *   - `canonicalRoute` the live canonical route, root-relative, flat
 *                      (e.g. '/resize-image-for-instagram'). Directory-style
 *                      routes with a trailing slash are normalized by the
 *                      serving layer; the registry stores the canonical form.
 *   - `indexed`        true if Google has already crawled this route. Indexed
 *                      routes are IMMUTABLE: once true, canonicalRoute may not
 *                      change without a redirect plan, which this registry
 *                      refuses by policy. Preserving indexed URLs is what
 *                      keeps the never-redirect strategy (review Task 5).
 *   - `isCanonical`     true if this route is THE canonical for the intent.
 *                      Reserved for future cases where an intent needs
 *                      non-canonical variants (e.g. trailing-slash or query
 *                      mirrors) that point back to the canonical via rel=
 *                      canonical; in the reviewed design every intent has
 *                      exactly one row with isCanonical: true.
 *
 * Invariants the registry must enforce at build time:
 *   1. canonicalRoute is unique across the entire registry — one URL, one
 *      route. (Duplicate URL ⇒ undefined canonical ⇒ cannibalization.)
 *   2. intentId is unique — every intent bound exactly once.
 *   3. indexed: true rows' canonicalRoute never changes between releases
 *      (diff the registry against last deploy; fail the build on regression).
 */
export interface UrlDefinition {
	intentId: string;
	canonicalRoute: string;
	indexed: boolean;
	isCanonical: boolean;
}

/** The URL Registry: an array of UrlDefinition. Interfaces only. */
export type UrlRegistry = UrlDefinition[];
