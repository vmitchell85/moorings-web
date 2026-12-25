/**
 * Helpers for theme art. Every theme module default-exports:
 *
 *   id        Matches an entry in resources/data/themes.json and the [data-theme] block in resources/css/themes/<id>.css.
 *   defs      Optional <svg><defs> markup (gradients, clip paths). Prefix ids with the theme id: all themes share one page.
 *   fixed()                            The fixed piece (buoy), 100×100.
 *   single({ bad, ghost, variant })    The one-square piece (dinghy), 100×100.
 *   double({ bad, vertical, variant }) The two-square piece (longboat), drawn across in 200×100; use doubleSvg() for vertical.
 *   dot({ large })                     The "marked empty" mark; large is the dock icon.
 *   backdrop()                         Markup for the fixed page background behind everything.
 *
 * bad: the piece breaks a rule and mistakes are highlighted. ghost: the faint first tap of a double.
 * variant: 0, 1 or 2, stable per board square, for themes that vary colors from piece to piece.
 */

export function svg(inner, { viewBox = '0 0 100 100', className = '' } = {}) {
    return `<svg class="piece${className ? ` ${className}` : ''}" viewBox="${viewBox}" aria-hidden="true">${inner}</svg>`;
}

/** Wraps art drawn across a 200×100 box, rotating it to stand in a 100×200 box when vertical. */
export function doubleSvg(inner, vertical) {
    return vertical
        ? svg(`<g transform="translate(100 0) rotate(90)">${inner}</g>`, { viewBox: '0 0 100 200' })
        : svg(inner, { viewBox: '0 0 200 100' });
}

/** A repeatable pseudo-random sequence, so backdrops look the same on every load. */
export function seededRandom(seed) {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/** A full-page SVG for backdrops, stretched to the viewport. */
export function backdropSvg(inner, viewBox = '0 0 1600 900') {
    return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inner}</svg>`;
}
