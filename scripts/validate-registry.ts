/**
 * Build-time registry validator.
 *
 * Runs over the four populated registry data files and enforces the cross- and
 * intra-registry invariants the resolver and the routing rely on. Throw an
 * Error naming the precise culprit on the first violation, so the build fails
 * loudly at validation rather than silently serving a broken/half page.
 *
 * Run via CLI (package.json script or directly):
 *     npx tsx scripts/validate-registry.ts
 *
 * Pure: only reads the imported data arrays and prints. No side effects beyond
 * console + process.exit. Does NOT modify any data file or Astro file.
 *
 * Rules enforced (numbered to match the spec):
 *  1. Every intentId referenced in the URL Registry must exist in the Intent Registry.
 *  2. No two URL Registry entries share the same canonicalRoute.
 *  3. One intent = one canonical URL: at most one URL entry per intentId with
 *     isCanonical: true.
 *  4. Every toolId referenced in the Intent Registry must exist in the Tool Registry.
 *  5. Every non-null presetId in the Intent Registry must exist in the Preset Registry.
 *  6. If a Tool has supportsPresets: false, all Intents referencing it must
 *     carry presetId: null. (intents for non-preset tools must not bind a preset)
 *  7. (toolId, presetId) is unique among intents with a non-null presetId —
 *     two pages for one tool+preset is the Phase 2 pilot's cannibalization bug.
 *  8. No two intents share a keyword string.
 *  9. Every intent has at least one URL row (no intent without an address).
 * 10. Every preset has exactly one version marked active.
 * 11. Every registered canonicalRoute is actually consumed by a page.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { urlRegistry } from '../src/registries/urls.data';
import { intentRegistry } from '../src/registries/intents.data';
import { toolRegistry } from '../src/registries/tools.data';
import { presetRegistry } from '../src/registries/presets.data';
import { resizeUseCases } from '../src/data/resize-use-cases';
import { compressUseCases } from '../src/data/compress-use-cases';
import { exifUseCases } from '../src/data/exif-use-cases';

/**
 * Collect every violation, then fail once with an aggregated report. Failing on
 * the first error hides cascading problems behind a single line; collecting all
 * lets the author fix the whole drift in one pass. If anything was found the
 * function throws an Error whose message lists every culprit.
 */
function validate(): string[] {
	const errors: string[] = [];

	// Pre-compute the existing-id sets for O(1) membership checks and precise
	// "missing id" messages.
	const intentIds = new Set(intentRegistry.map((i) => i.id));
	const toolIds = new Set(toolRegistry.map((t) => t.id));
	const presetIds = new Set(presetRegistry.map((p) => p.id));

	/**
	 * Rule 1 — every URL's intentId must exist in the Intent Registry.
	 * Also Rule 3 (one canonical per intent) keys off intentId, so a dangling
	 * intentId would make Rule 3's counting misleading — we still report it
	 * here as the root cause.
	 */
	for (const url of urlRegistry) {
		if (!intentIds.has(url.intentId)) {
			errors.push(
				`[Rule 1] URL entry with canonicalRoute "${url.canonicalRoute}" references intentId "${url.intentId}" which does not exist in the Intent Registry.`
			);
		}
	}

	/**
	 * Rule 2 — canonicalRoute uniqueness. The flat URL strategy depends on one
	 * route serving one intent; a duplicate route would make the canonical
	 * ambiguous (cannibalization).
	 */
	const routes = new Map<string, number>();
	for (const url of urlRegistry) {
		routes.set(url.canonicalRoute, (routes.get(url.canonicalRoute) ?? 0) + 1);
	}
	for (const [route, count] of routes) {
		if (count > 1) {
			errors.push(
				`[Rule 2] canonicalRoute "${route}" appears ${count} times in the URL Registry — each route must be unique.`
			);
		}
	}

	/**
	 * Rule 3 — one intent = one canonical URL. At most one URL entry per
	 * intentId may have isCanonical: true. (Multiple non-canonical mirrors
	 * are allowed in principle and not checked here; the registry design today
	 * has exactly one canonical row per intent.)
	 */
	const canonicalPerIntent = new Map<string, string[]>();
	for (const url of urlRegistry) {
		if (url.isCanonical) {
			const list = canonicalPerIntent.get(url.intentId) ?? [];
			list.push(url.canonicalRoute);
			canonicalPerIntent.set(url.intentId, list);
		}
	}
	for (const [intentId, routes] of canonicalPerIntent) {
		if (routes.length > 1) {
			errors.push(
				`[Rule 3] intentId "${intentId}" has ${routes.length} URLs marked isCanonical: true (${routes.join(', ')}). One intent = one canonical URL.`
			);
		}
	}

	/**
	 * Rules 4, 5, 6 — all keyed off the Intent Registry, so a single loop.
	 */
	for (const intent of intentRegistry) {
		// Rule 4 — toolId must exist in the Tool Registry.
		if (!toolIds.has(intent.toolId)) {
			errors.push(
				`[Rule 4] Intent "${intent.id}" references toolId "${intent.toolId}" which does not exist in the Tool Registry.`
			);
		}

		// Rule 5 — a non-null presetId must exist in the Preset Registry.
		if (intent.presetId !== null && !presetIds.has(intent.presetId)) {
			errors.push(
				`[Rule 5] Intent "${intent.id}" references presetId "${intent.presetId}" which does not exist in the Preset Registry.`
			);
		}

		// Rule 6 — if the Intent's tool does NOT support presets, the Intent
		// must not bind one. Resolve the tool (only if it exists, else Rule 4
		// already reported it) and check supportsPresets.
		const tool = toolRegistry.find((t) => t.id === intent.toolId);
		if (tool && tool.supportsPresets === false && intent.presetId !== null) {
			errors.push(
				`[Rule 6] Intent "${intent.id}" binds presetId "${intent.presetId}" but its tool "${tool.id}" has supportsPresets: false — such intents must have presetId: null.`
			);
		}
	}

	/**
	 * Rule 7 — one (tool, preset) pair, one intent. This is the precise shape
	 * of the Phase 2 pilot's bug: a second intent bound to resize+instagram-post
	 * meant two pages competing to answer one query.
	 *
	 * Only intents with a non-null presetId participate. For a
	 * supportsPresets:false tool, Rule 6 forces presetId: null on EVERY one of
	 * its intents, so (compress, null) is shared by all of them by design —
	 * flagging that would make the rule unsatisfiable rather than protective.
	 * Keyword uniqueness (Rule 8) is what separates those intents instead.
	 */
	const pairToIntents = new Map<string, string[]>();
	for (const intent of intentRegistry) {
		if (intent.presetId === null) continue;
		const pair = `${intent.toolId} + ${intent.presetId}`;
		const list = pairToIntents.get(pair) ?? [];
		list.push(intent.id);
		pairToIntents.set(pair, list);
	}
	for (const [pair, ids] of pairToIntents) {
		if (ids.length > 1) {
			errors.push(
				`[Rule 7] tool+preset "${pair}" is claimed by ${ids.length} intents (${ids.join(', ')}). One tool+preset pair must map to exactly one intent, or the two pages cannibalize each other.`
			);
		}
	}

	/**
	 * Rule 8 — a keyword belongs to exactly one intent. Two intents targeting
	 * the same query is cannibalization by definition, and for the null-preset
	 * tools (compress, strip-exif) this is the ONLY check standing between two
	 * pages and the same search demand.
	 *
	 * Compared case-insensitively and trimmed: "Compress Image To 1MB" and
	 * "compress image to 1mb" are the same query to a search engine, so treating
	 * them as distinct would let the duplicate through on a capitalization
	 * difference.
	 */
	const keywordToIntents = new Map<string, string[]>();
	for (const intent of intentRegistry) {
		for (const keyword of intent.keywords) {
			const normalized = keyword.trim().toLowerCase();
			const list = keywordToIntents.get(normalized) ?? [];
			// Guard against the same intent listing one keyword twice — that is
			// a duplicate to clean up, but it is not cannibalization, so it
			// should not be reported as two intents fighting.
			if (!list.includes(intent.id)) list.push(intent.id);
			keywordToIntents.set(normalized, list);
		}
	}
	for (const [keyword, ids] of keywordToIntents) {
		if (ids.length > 1) {
			errors.push(
				`[Rule 8] keyword "${keyword}" is targeted by ${ids.length} intents (${ids.join(', ')}). One keyword must map to exactly one intent.`
			);
		}
	}

	/**
	 * Rule 9 — every intent needs an address. Rule 3 caps an intent at one
	 * canonical URL but says nothing about zero: an intent with no URL row is a
	 * page identity that can never be reached, which usually means someone
	 * added the intent and forgot the URL half of the migration.
	 */
	const intentsWithUrl = new Set(urlRegistry.map((u) => u.intentId));
	for (const intent of intentRegistry) {
		if (!intentsWithUrl.has(intent.id)) {
			errors.push(
				`[Rule 9] Intent "${intent.id}" has no URL Registry row — it has no canonical route and can never be served.`
			);
		}
	}

	/**
	 * Rule 10 — exactly one active version per preset. The resolver treats the
	 * active version as the source of truth for dimensions: with zero it
	 * degrades to null width/height (a page silently loses its preset), and
	 * with two it takes whichever comes first in the array, making the rendered
	 * size depend on authoring order.
	 */
	for (const preset of presetRegistry) {
		const active = preset.versions.filter((v) => v.active);
		if (active.length !== 1) {
			errors.push(
				`[Rule 10] Preset "${preset.id}" has ${active.length} versions marked active (expected exactly 1)${
					active.length > 1 ? ` — versions ${active.map((v) => v.version).join(', ')}` : ''
				}.`
			);
		}
	}

	/**
	 * Rule 11 — a registered route must actually be read by a page.
	 *
	 * Rule 9 catches an intent with no URL. Nothing caught the inverse: a URL
	 * row pointing at a page that never consults the registry. That is not
	 * hypothetical — /remove-exif-metadata sat like that, with a full intent row
	 * supplying a title and description while the page hardcoded its own. The
	 * registry silently stopped being the source of truth for that route and no
	 * check noticed, which is precisely the failure mode this whole layer exists
	 * to prevent.
	 *
	 * A route counts as consumed if either:
	 *   - a page calls requireRoute('<slug>') or resolveRoute('<slug>'), or
	 *   - the slug appears in one of the use-case data files, which is how
	 *     [slug].astro generates its pages (it resolves by useCase.slug rather
	 *     than by a literal, so there is no string in the source to grep for).
	 */
	const pagesDir = fileURLToPath(new URL('../src/pages', import.meta.url));
	const pageSources = readdirSync(pagesDir, { recursive: true, encoding: 'utf8' })
		.filter((f) => typeof f === 'string' && (f.endsWith('.astro') || f.endsWith('.tsx')))
		.map((f) => readFileSync(`${pagesDir}/${f}`, 'utf8'))
		.join('\n');

	const consumed = new Set<string>([
		...resizeUseCases.map((u) => u.slug),
		...compressUseCases.map((u) => u.slug),
		...exifUseCases.map((u) => u.slug),
		// Literal slugs passed to the resolver from a standalone page.
		...Array.from(
			pageSources.matchAll(/(?:requireRoute|resolveRoute)\(\s*['"]([^'"]+)['"]/g),
			(m) => m[1]
		),
	]);

	for (const url of urlRegistry) {
		const slug = url.canonicalRoute.replace(/^\//, '');
		if (!consumed.has(slug)) {
			errors.push(
				`[Rule 11] canonicalRoute "${url.canonicalRoute}" (intent "${url.intentId}") is registered but no page reads it — no requireRoute("${slug}") call and no matching use-case row. Its registry copy is dead data: either wire the page to the registry or remove the row.`
			);
		}
	}

	return errors;
}

function main(): void {
	const errors = validate();

	if (errors.length === 0) {
		// One-line success summary so CI logs show what was checked.
		console.log(
			`✓ Registry validation passed: ${toolRegistry.length} tools, ${presetRegistry.length} presets, ${intentRegistry.length} intents, ${urlRegistry.length} urls.`
		);
		return;
	}

	// Aggregated report — every culprit on its own line, numbered.
	const message =
		`Registry validation failed — ${errors.length} problem(s) found:\n` +
		errors.map((e, i) => `  ${i + 1}. ${e}`).join('\n');
	// Throw so a CLI runner / npm script surfaces a non-zero exit.
	throw new Error(message);
}

main();
