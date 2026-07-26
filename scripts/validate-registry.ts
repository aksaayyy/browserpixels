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
 */

import { urlRegistry } from '../src/registries/urls.data';
import { intentRegistry } from '../src/registries/intents.data';
import { toolRegistry } from '../src/registries/tools.data';
import { presetRegistry } from '../src/registries/presets.data';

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
