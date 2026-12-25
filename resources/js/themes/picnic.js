import { svg, doubleSvg, backdropSvg, seededRandom } from './shared.js';

const RED = '#D7332E';
const RED_DARK = '#8E1B17';
const WICKER = '#C98A3E';
const WICKER_DARK = '#6B3F14';

const defs = `
<pattern id="picnic-gingham" width="16" height="16" patternUnits="userSpaceOnUse">
    <rect width="16" height="16" fill="#FFFFFF"/>
    <rect width="8" height="16" fill="${RED}" opacity="0.6"/>
    <rect width="16" height="8" fill="${RED}" opacity="0.6"/>
</pattern>
<pattern id="picnic-gingham-small" width="10" height="10" patternUnits="userSpaceOnUse">
    <rect width="10" height="10" fill="#FFFFFF"/>
    <rect width="5" height="10" fill="${RED}" opacity="0.6"/>
    <rect width="10" height="5" fill="${RED}" opacity="0.6"/>
</pattern>
<pattern id="picnic-weave" width="12" height="10" patternUnits="userSpaceOnUse">
    <rect width="12" height="10" fill="#D99B4C"/>
    <rect x="0" y="0" width="6" height="5" fill="#B87730"/>
    <rect x="6" y="5" width="6" height="5" fill="#B87730"/>
    <path d="M0 5 H12 M0 0 H12" stroke="#8A5520" stroke-width="1"/>
</pattern>
<linearGradient id="picnic-bun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9AE5E"/><stop offset="1" stop-color="#C47F33"/></linearGradient>`;

/** One black ant, about 22 units long, facing +x before rotation. */
function ant(x, y, angle = 0, scale = 1) {
    return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" stroke="#111" stroke-width="1.6" stroke-linecap="round" fill="none">
        <path d="M-2 0 L-6 -6 M-2 0 L-6 6 M1 0 L1 -7 M1 0 L1 7 M3 0 L7 -6 M3 0 L7 6"/>
        <path d="M10 -1 L14 -6 M10 1 L14 6"/>
        <g fill="#111" stroke="#FFF" stroke-width="0.9">
            <ellipse cx="-7" cy="0" rx="5.5" ry="4"/>
            <ellipse cx="1.5" cy="0" rx="3.2" ry="2.6"/>
            <circle cx="8.5" cy="0" r="3.2"/>
        </g>
    </g>`;
}

/** Scalloped lettuce edge across x0..x1, hanging below y. */
function lettuce(x0, x1, y) {
    let d = `M${x0} ${y - 6}`;
    for (let x = x0; x < x1; x += 12) {
        d += ` Q${x + 3} ${y + 9} ${x + 6} ${y + 4} Q${x + 9} ${y + 10} ${x + 12} ${y}`;
    }
    return `${d} L${x1} ${y - 6} Z`;
}

/** Cheese slice with triangular drips. */
function cheese(x0, x1, y) {
    let d = `M${x0} ${y - 6} L${x1} ${y - 6} L${x1} ${y}`;
    for (let x = x1; x > x0; x -= 26) {
        d += ` L${x - 6} ${y} L${x - 11} ${y + 9} L${x - 16} ${y} L${Math.max(x0, x - 26)} ${y}`;
    }
    return `${d} Z`;
}

export default {
    id: 'picnic',
    defs,

    /** A gingham blanket spread at a slight angle, two corners folded over. */
    fixed() {
        const shape = 'M16 16 H66 L84 34 V84 H34 L16 66 Z';
        return svg(`
            <g transform="rotate(-8 50 50)">
                <path d="${shape}" transform="translate(3 4)" fill="#2F5E14" opacity="0.35"/>
                <path d="${shape}" fill="url(#picnic-gingham)" stroke="${RED_DARK}" stroke-width="3" stroke-linejoin="round"/>
                <path d="M66 16 L66 34 L84 34 Z" fill="#FBE3DF" stroke="${RED_DARK}" stroke-width="2.5" stroke-linejoin="round"/>
                <path d="M16 66 L34 66 L34 84 Z" fill="#FBE3DF" stroke="${RED_DARK}" stroke-width="2.5" stroke-linejoin="round"/>
            </g>`);
    },

    /** A woven wicker basket with an arched handle and a gingham cloth peeking out. */
    single({ bad = false, ghost = false } = {}) {
        return svg(
            `<path d="M33 50 C31 14 69 14 67 50" fill="none" stroke="${WICKER_DARK}" stroke-width="9" stroke-linecap="round"/>
            <path d="M33 50 C31 14 69 14 67 50" fill="none" stroke="#D99B4C" stroke-width="4" stroke-linecap="round"/>
            <path d="M22 48 C28 38 38 44 44 38 C52 46 62 36 78 46 L78 52 H22 Z" fill="url(#picnic-gingham-small)" stroke="${RED_DARK}" stroke-width="2" stroke-linejoin="round"/>
            <path d="M18 52 H82 L74 88 H26 Z" fill="url(#picnic-weave)" stroke="${WICKER_DARK}" stroke-width="3" stroke-linejoin="round"/>
            <rect x="14" y="47" width="72" height="9" rx="4.5" fill="#A8692A" stroke="${WICKER_DARK}" stroke-width="2.5"/>
            <path d="M56 52 L74 52 L68 68 Z" fill="url(#picnic-gingham-small)" stroke="${RED_DARK}" stroke-width="2" stroke-linejoin="round"/>
            ${bad ? ant(20, 84, -19, 1.3) + ant(60, 70, -19, 1.3) + ant(84, 32, -75, 1.3) : ''}`,
            { className: ghost ? 'ghost' : '' },
        );
    },

    /** A long submarine sandwich: bun, cheese, tomato, lettuce, bun. */
    double({ bad = false, vertical = false } = {}) {
        let tomatoes = '';
        for (let x = 34; x < 180; x += 36) {
            tomatoes += `<path d="M${x - 15} 54 A15 11 0 0 0 ${x + 15} 54 Z" fill="#E2392F" stroke="#8E1B17" stroke-width="2"/>
                <circle cx="${x - 6}" cy="58" r="2" fill="#FFD0B8"/><circle cx="${x + 6}" cy="58" r="2" fill="#FFD0B8"/>`;
        }
        let seeds = '';
        for (let x = 30; x < 180; x += 22) {
            seeds += `<ellipse cx="${x}" cy="${x % 44 ? 30 : 36}" rx="3" ry="1.6" fill="#FFF4D6" transform="rotate(${x % 3 ? 20 : -20} ${x} ${x % 44 ? 30 : 36})"/>`;
        }
        return doubleSvg(
            `<rect x="10" y="62" width="180" height="22" rx="11" fill="#D89A4C" stroke="${WICKER_DARK}" stroke-width="3"/>
            <path d="${lettuce(10, 190, 64)}" fill="#5CB82E" stroke="#2C6B12" stroke-width="2" stroke-linejoin="round"/>
            ${tomatoes}
            <path d="${cheese(12, 188, 54)}" fill="#FFC928" stroke="#B07A00" stroke-width="2" stroke-linejoin="round"/>
            <path d="M10 48 C10 22 40 16 100 16 C160 16 190 22 190 48 Z" fill="url(#picnic-bun)" stroke="${WICKER_DARK}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M60 24 L52 40 M100 21 L94 40 M140 24 L134 40" stroke="#9C5E22" stroke-width="2.5" stroke-linecap="round"/>
            ${seeds}
            ${bad ? ant(40, 30, 8, 1.1) + ant(78, 24, 0, 1.1) + ant(116, 24, 0, 1.1) + ant(154, 30, -10, 1.1) : ''}`,
            vertical,
        );
    },

    /** A daisy: small to mark an empty square, large for the dock icon. */
    dot({ large = false } = {}) {
        const r = large ? 40 : 19;
        let petals = '';
        for (let i = 0; i < 8; i++) {
            petals += `<ellipse cx="50" cy="${50 - r * 0.55}" rx="${r * 0.24}" ry="${r * 0.45}" transform="rotate(${i * 45} 50 50)"/>`;
        }
        return svg(`<g fill="#FFFFFF" stroke="#2C6B12" stroke-width="${large ? 2.5 : 1.5}">${petals}</g>
            <circle cx="50" cy="50" r="${r * 0.3}" fill="#FFC928" stroke="#B07A00" stroke-width="${large ? 2.5 : 1.5}"/>`);
    },

    /** A faint sunny park: sun glow, a few clouds, drifting dandelion seeds and a grass fringe. */
    backdrop() {
        const random = seededRandom(718);
        const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#FFFFFF" opacity="0.07">
            <ellipse cx="0" cy="0" rx="70" ry="26"/><ellipse cx="-40" cy="8" rx="44" ry="20"/><ellipse cx="44" cy="6" rx="50" ry="22"/><ellipse cx="6" cy="-18" rx="40" ry="26"/></g>`;
        let seeds = '';
        for (let i = 0; i < 16; i++) {
            const x = random() * 1600;
            const y = 80 + random() * 600;
            let rays = '';
            for (let k = 0; k < 7; k++) {
                const a = (-90 + (k - 3) * 22) * (Math.PI / 180);
                rays += `<line x1="0" y1="0" x2="${(Math.cos(a) * 12).toFixed(1)}" y2="${(Math.sin(a) * 12).toFixed(1)}"/>`;
            }
            seeds += `<g class="picnic-seed" style="--float: ${14 + (i % 5) * 4}s; animation-delay: ${(-i * 2.3).toFixed(1)}s" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(random() * 60 - 30).toFixed(0)})">
                <g stroke="#FFFFFF" stroke-width="1.4" opacity="0.18"><line x1="0" y1="0" x2="0" y2="16"/>${rays}</g></g>`;
        }
        let blades = '';
        for (let x = 0; x < 1600; x += 14) {
            const h = 20 + random() * 50;
            const lean = random() * 16 - 8;
            blades += `<path d="M${x} 900 Q${x + lean / 2} ${900 - h / 2} ${x + lean} ${(900 - h).toFixed(0)}"/>`;
        }
        return backdropSvg(`
            <circle cx="1350" cy="110" r="160" fill="#FFE27A" opacity="0.06"/>
            <circle cx="1350" cy="110" r="80" fill="#FFE27A" opacity="0.07"/>
            ${cloud(260, 120, 1.2)}${cloud(820, 70, 0.9)}${cloud(1150, 260, 0.7)}
            ${seeds}
            <g fill="none" stroke="#7CC24A" stroke-width="3" stroke-linecap="round" opacity="0.07">${blades}</g>`);
    },
};
