/**
 * Engine map — the single seam from a resolved `engine` string to the React
 * component that renders the tool, plus the prop-shaping that turns a use-case
 * content row into that component's preset props.
 *
 * Single responsibility: keep "which component for this engine" + "what props
 * does it need" in ONE place, so [slug].astro never branches on tool types and
 * adding a new tool is "add an entry here" rather than "edit the template".
 *
 * This is the only module that imports the React components AND knows about the
 * *UseCase content shapes. The route file imports neither directly — it renders
 * via the engine map and stays tool-agnostic.
 *
 * Content-layer contract: the use-case row passed to `props(useCase)` is the
 * existing presentation content (width/height/quality/etc.) — the registry owns
 * identity, SEO, and canonical routing; the use-case files own content. The
 * resolver emits the identity+SEO view; this map emits the component view. Both
 * are consumed by [slug].astro.
 *
 * NOTE on `any` here: the three use-case types differ per tool, and a single
 * `props()` signature has to accept any of them. Narrowing would require a
 * discriminated union across the three content types, which we don't have a
 * shared type for yet. Keeping it loose at the seam is deliberate: the engine
 * entry's `props()` is only ever called with a use-case row whose `tool`
 * matches that engine (guaranteed by the route's tool/engine lookup), so the
 * field access is safe in practice. A future phase can introduce a shared
 * `ContentUseCase` interface and tighten this to a generic.
 */
import type { ToolEngine } from './tool-registry';
import ImageResizer from '../components/ImageResizer.tsx';
import ImageCompressor from '../components/ImageCompressor.tsx';
import MetadataStripper from '../components/MetadataStripper.tsx';

/** The component view for one engine. */
export interface EngineEntry {
	/** React component to render (client:only on the page). */
	Component: any;
	/**
	 * Shape a use-case content row into the component's preset props.
	 * Called with the row whose `tool` matches this engine — see the file note.
	 */
	props: (useCase: any) => Record<string, unknown>;
}

/**
 * The engine → component + props map. Engine strings must match the
 * `ToolEngine` union in tool-registry.ts; this is the resolution point.
 *
 * Keyed by `ToolEngine` (not `string`) so a typo like 'resizer' fails the build
 * — and adding a new engine to the union without adding an entry here is the
 * kind of drift `astro check` will flag as an unhandled case, not a silent
 * runtime miss.
 */
export const engineMap: Record<ToolEngine, EngineEntry> = {
	// resize — preset-driven; lay down exact width/height from the use-case row.
	// (During the migration the use-case row is still the content source for
	// width/height; once all rows migrate, the preset's active version drives
	// it and this props() can read from the resolver instead.)
	resize: {
		Component: ImageResizer,
		props: (u) => ({
			presetMode: 'exact',
			presetWidth: u.presetWidth,
			presetHeight: u.presetHeight,
		}),
	},
	// compress — quality-driven; seed the slider + label from the row.
	compress: {
		Component: ImageCompressor,
		props: (u) => ({
			presetQuality: u.presetQuality,
			presetLabel: u.presetLabel,
		}),
	},
	// strip-exif — no presets, no props. (Hub page stays standalone; this entry
	// exists so the engine map is complete and a registry-driven exif pSEO page
	// would resolve correctly if/when one is added.)
	'strip-exif': {
		Component: MetadataStripper,
		props: () => ({}),
	},
	// Not yet built — declared in the ToolEngine union for forward-compatibility.
	// The route must handle a missing entry rather than crash; the seam returns
	// null from resolveEngine when an engine has no entry yet.
	crop: { Component: null, props: () => ({}) },
	export: { Component: null, props: () => ({}) },
	// convert IS built, but deliberately has no entry here. Its pages are
	// standalone .astro routes (one per format pair) composing
	// FormatConverter.astro — an Astro component, not a React island — so there
	// is nothing for [slug].astro to mount. Those pages consume the registry
	// directly via requireRoute() instead of going through this map. A null
	// entry keeps the Record<ToolEngine, …> exhaustive without implying the
	// tool is unimplemented.
	convert: { Component: null, props: () => ({}) },
};
