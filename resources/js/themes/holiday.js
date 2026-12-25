import { svg, doubleSvg, seededRandom, backdropSvg } from './shared.js';

/* Tree Toppers: the original Christmas design. */
const C = {
    night: '#0A211F',
    pine: '#125C38',
    pineLight: '#298C52',
    pineMid: '#1C7545',
    trunk: '#73451F',
    berry: '#C72130',
    gold: '#FFCC40',
    snow: '#F5F7FF',
    cream: '#FFF2D1',
    outline: '#E07B00',
    berryDark: '#7E1420',
};

const defs = `
<radialGradient id="holiday-glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#FFCC40" stop-opacity="0.55"/><stop offset="0.6" stop-color="#FFCC40" stop-opacity="0.18"/><stop offset="1" stop-color="#FFCC40" stop-opacity="0"/></radialGradient>`;

/** A five-pointed star path; `turn` rotates it (degrees) so it can be counter-rotated in vertical doubles. */
function star(cx, cy, outer, inner = outer * 0.42, turn = 0) {
    const points = [];
    for (let i = 0; i < 10; i++) {
        const r = i % 2 ? inner : outer;
        const a = ((-90 + turn + i * 36) * Math.PI) / 180;
        points.push(`${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`);
    }
    return `M${points.join(' L')} Z`;
}

const starFill = (bad) => (bad ? C.berry : C.gold);
const starStroke = (bad) => (bad ? C.berryDark : C.outline);

/** A six-armed snowflake centered on (cx, cy). */
function flake(cx, cy, r, stroke) {
    let arms = '';
    for (let i = 0; i < 6; i++) {
        const a = (i * 60 * Math.PI) / 180;
        const x = cx + r * Math.cos(a);
        const y = cy + r * Math.sin(a);
        arms += `M${cx} ${cy} L${x.toFixed(1)} ${y.toFixed(1)} `;
        // Small barbs two-thirds along each arm.
        const bx = cx + r * 0.6 * Math.cos(a);
        const by = cy + r * 0.6 * Math.sin(a);
        for (const side of [-1, 1]) {
            const b = a + (side * 40 * Math.PI) / 180;
            arms += `M${bx.toFixed(1)} ${by.toFixed(1)} L${(bx + r * 0.32 * Math.cos(b)).toFixed(1)} ${(by + r * 0.32 * Math.sin(b)).toFixed(1)} `;
        }
    }
    return `<path d="${arms}" fill="none" stroke="${stroke}" stroke-width="${Math.max(1.2, r / 6).toFixed(1)}" stroke-linecap="round"/>`;
}

export default {
    id: 'holiday',
    defs,

    fixed() {
        return svg(`
            <rect x="43" y="72" width="14" height="16" rx="2" fill="${C.trunk}"/>
            <path d="M50 40 L80 76 L20 76 Z" fill="${C.pine}" stroke="${C.pine}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M50 25 L74 56 L26 56 Z" fill="${C.pineMid}" stroke="${C.pineMid}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M50 10 L67 37 L33 37 Z" fill="${C.pineLight}" stroke="${C.pineLight}" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="37" cy="68" r="4.5" fill="${C.berry}"/>
            <circle cx="59" cy="48" r="4.5" fill="${C.berry}"/>
            <circle cx="63" cy="69" r="4.5" fill="${C.gold}"/>
            <circle cx="42" cy="47" r="4" fill="${C.gold}"/>`);
    },

    single({ bad = false, ghost = false } = {}) {
        return svg(
            `${bad ? '' : '<circle cx="50" cy="50" r="46" fill="url(#holiday-glow)"/>'}
            <path d="${star(50, 53, 38)}" fill="${starFill(bad)}" stroke="${starStroke(bad)}" stroke-opacity="0.6" stroke-width="3.5" stroke-linejoin="round"/>`,
            { className: ghost ? 'ghost' : '' },
        );
    },

    double({ bad = false, vertical = false } = {}) {
        // Counter-rotate the stars so they stay upright when doubleSvg turns the piece.
        const turn = vertical ? -90 : 0;
        const edge = bad ? C.berry : C.gold;
        return doubleSvg(
            `<rect x="6" y="8" width="188" height="84" rx="22" fill="${C.cream}" stroke="${edge}" stroke-width="6"/>
            <rect x="78" y="43" width="44" height="14" rx="5" fill="${edge}"/>
            <path d="${star(50, 50, 33, 14, turn)}" fill="${starFill(bad)}" stroke="${starStroke(bad)}" stroke-opacity="0.6" stroke-width="3" stroke-linejoin="round"/>
            <path d="${star(150, 50, 33, 14, turn)}" fill="${starFill(bad)}" stroke="${starStroke(bad)}" stroke-opacity="0.6" stroke-width="3" stroke-linejoin="round"/>`,
            vertical,
        );
    },

    dot({ large = false } = {}) {
        return large
            ? svg(flake(50, 50, 30, C.snow))
            : svg(`<circle cx="50" cy="50" r="9" fill="#7D8794" fill-opacity="0.55"/>`);
    },

    /** About seventy faint snowflakes falling slowly and drifting side to side. */
    backdrop() {
        const random = seededRandom(1225);
        let flakes = '';
        for (let i = 0; i < 70; i++) {
            const x = random() * 1600;
            const y = random() * 900;
            const r = 2 + random() * 5;
            const shape = r > 5 ? flake(x, y, r * 1.6, '#FFFFFF') : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="#FFFFFF"/>`;
            const fall = 22 + random() * 26;
            const sway = 5 + random() * 5;
            // Each flake starts at its own y (so it shows without motion) and falls from just above the top to just below the bottom.
            flakes += `<g class="holiday-fall" style="--from: ${(-y - 20).toFixed(0)}px; --to: ${(920 - y).toFixed(0)}px; --fall: ${fall.toFixed(1)}s; animation-delay: -${(((y + 20) / 940) * fall).toFixed(1)}s"><g class="holiday-sway" style="--sway: ${sway.toFixed(1)}s; --drift: ${(12 + random() * 24).toFixed(0)}px">${shape}</g></g>`;
        }
        return backdropSvg(`<g opacity="0.55">${flakes}</g>`);
    },
};
