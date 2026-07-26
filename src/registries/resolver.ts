/**
 * Resolver — the glue between the four registries and the Astro pages.
 *
 * Single responsibility: given an incoming URL slug (the canonicalRoute minus
 * the leading slash, e.g. 'resize-image-for-instagram'), walk the four
 * registries in sequence and return ONE unified, page-ready object. It is the
 * only place that joins the registries together, so the page layer never has to
 * know the four-table shape — it consumes a single resolved view.
 *
 * Join order (the data-flow the four registries were designed to support):
 *     slug ──► URL Registry      (intentId)
 *          ──► Intent Registry   (toolId, presetId, seoTitle, seoDescription)
 *          ──► Tool Registry     (engine)
 *          ──► Preset Registry   (active version → width/height)
 *
 * Contract:
 *   - Purely functional. No side effects, no globals mutated, no I/O, no Date,
 *     no Math.random. Deterministic: the same slug always yields the same result.
 *   - Reads only the four `*.data.ts` arrays imported at module top.
 *   - Defensive, not noisy: an unknown slug returns `null` rather than throwing,
 *     so callers (a `[slug].astro` getStaticPaths / 404 path) decide how to
 *     react. A slug the URL registry doesn't know is simply "no page here" —
 *     not a crash. (A separate cross-registry validator, run at build time, is
 *     the right place to FAIL loudly on a dangling intentId/toolId/presetId; the
 *     resolver at request/render time favors graceful null.)
 *
 * Width/height semantics: they are non-null only when the intent is preset-driven
 * (presetId !== null) AND the preset has an active version. For
 * `supportsPresets: false` tools (compress, strip-exif) presetId is null, so
 * width/height come back null — the calling tool ignores dimensions.
 *
 * The order above is also why a missing preset or tool, if registries drift
 * apart mid-migration, degrades to nulls/blank engine rather than producing a
 * malformed half-page — the join short-circuits cleanly.
 */

import { urlRegistry } from './urls.data';
import { intentRegistry } from './intents.data';
import { toolRegistry } from './tools.data';
import { presetRegistry } from './presets.data';

/** The unified, page-ready view a single Astro page consumes. */
export interface ResolvedRoute {
	/** Engine string from the Tool Registry; resolved to a React component at the routing seam. */
	engine: string;
	/** Active-preset target width in px, or null if the tool isn't preset-driven. */
	width: number | null;
	/** Active-preset target height in px, or null if the tool isn't preset-driven. */
	height: number | null;
	/** <title> for the page answering this intent. */
	seoTitle: string;
	/** meta description for the page answering this intent. */
	seoDescription: string;
}

/**
 * Resolve an incoming slug to its unified page view.
 *
 * @param slug the URL slug without a leading slash, e.g. 'resize-image-for-instagram'.
 * @returns the resolved view, or `null` when the slug is not in the URL registry
 *          (no page here — callers treat as a miss, e.g. fall through to 404 /
 *          getStaticPaths filtering).
 *
 * Pure and deterministic: identical input ⇒ identical output; no side effects.
 */
export function resolveRoute(slug: string): ResolvedRoute | null {
	// 1. URL Registry: slug → intentId (and confirm it's the canonical binding).
	const url = urlRegistry.find((entry) => entry.canonicalRoute === `/${slug}`);
	if (!url) return null;

	// 2. Intent Registry: intentId → toolId, presetId, SEO presentation.
	const intent = intentRegistry.find((entry) => entry.id === url.intentId);
	if (!intent) return null;

	// 3. Tool Registry: toolId → engine string.
	const tool = toolRegistry.find((entry) => entry.id === intent.toolId);
	if (!tool) return null;

	// 4. Preset Registry: presetId → active version → width/height.
	// Width/height are null unless the intent is preset-driven. For
	// supportsPresets:false tools, presetId is null by registry contract, so
	// this block returns null naturally even before consulting the preset table.
	let width: number | null = null;
	let height: number | null = null;
	if (intent.presetId) {
		const preset = presetRegistry.find((entry) => entry.id === intent.presetId);
		// The active version is the source of truth for current dimensions;
		// `active` should be exactly one per preset. If none is found (data
		// drift during migration), we degrade to null rather than fabricate a size.
		const activeVersion = preset?.versions.find((v) => v.active);
		if (activeVersion) {
			width = activeVersion.width;
			height = activeVersion.height;
		}
	}

	return {
		engine: tool.engine,
		width,
		height,
		seoTitle: intent.seoTitle,
		seoDescription: intent.seoDescription,
	};
}

/**
 * Same lookup as `resolveRoute`, but throws instead of returning null.
 *
 * The graceful-null contract above exists for `[slug].astro`, which renders a
 * mix of registered and not-yet-registered routes and must degrade to the
 * use-case row for the latter. A page that is registry-governed by design has
 * the opposite requirement: if its binding is missing there is no sensible
 * fallback, and silently rendering an empty <title> would be far worse than
 * failing. Since this runs inside getStaticPaths/frontmatter, throwing fails
 * the build — the registry cannot quietly stop being the source of truth.
 *
 * Use this from standalone pages that declare themselves registry-governed;
 * use `resolveRoute` where a miss is a legitimate outcome.
 *
 * @param slug the URL slug without a leading slash.
 * @throws if the slug has no canonical URL row, or its intent/tool binding is broken.
 */
export function requireRoute(slug: string): ResolvedRoute {
	const resolved = resolveRoute(slug);
	if (!resolved) {
		throw new Error(
			`requireRoute("${slug}"): no registry binding found. This page declares itself ` +
				`registry-governed, so its route needs a row in urls.data.ts pointing at an ` +
				`intent in intents.data.ts (whose toolId must exist in tools.data.ts). ` +
				`Run \`npm run validate\` to see which link is missing.`
		);
	}
	return resolved;
}
