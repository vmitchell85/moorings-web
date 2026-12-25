import { svg, doubleSvg, backdropSvg, seededRandom } from './shared.js';

const defs = `
<linearGradient id="garden-skep" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7D06A"/><stop offset="1" stop-color="#C98E24"/></linearGradient>
<linearGradient id="garden-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D49A5E"/><stop offset="1" stop-color="#A8693A"/></linearGradient>
<linearGradient id="garden-wood-bad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9A08A"/><stop offset="1" stop-color="#8C7766"/></linearGradient>`;

const OUTLINE = '#3E3420';
const PETALS = [
    { fill: '#F48FB1', edge: '#B8456F', center: '#F9C74F' }, // pink
    { fill: '#FFD54F', edge: '#B8860B', center: '#E07A2E' }, // yellow
    { fill: '#B39DDB', edge: '#6A4FA3', center: '#F9C74F' }, // lavender
];
const BAD = { fill: '#A88B6A', edge: '#6B5338', center: '#7D6A55' };

/** Five round petals around (cx, cy). */
function petals(cx, cy, r, d, color, stroke = 2.5) {
    let out = '';
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        out += `<circle cx="${(cx + Math.cos(a) * d).toFixed(1)}" cy="${(cy + Math.sin(a) * d).toFixed(1)}" r="${r}" fill="${color.fill}" stroke="${color.edge}" stroke-width="${stroke}"/>`;
    }
    return out + `<circle cx="${cx}" cy="${cy}" r="${(r * 0.72).toFixed(1)}" fill="${color.center}" stroke="${color.edge}" stroke-width="${stroke}"/>`;
}

/** A pair of leaves around (x, y), seen from above. */
function leaves(x, y, bad) {
    const fill = bad ? '#9C8C5A' : '#6BB04A';
    const edge = bad ? '#5E5232' : '#2F6B2A';
    return `<path d="M${x} ${y} Q${x - 4} ${y - 16} ${x + 6} ${y - 20} Q${x + 8} ${y - 8} ${x} ${y} Z" fill="${fill}" stroke="${edge}" stroke-width="2"/>
        <path d="M${x} ${y} Q${x + 4} ${y + 16} ${x - 6} ${y + 20} Q${x - 8} ${y + 8} ${x} ${y} Z" fill="${fill}" stroke="${edge}" stroke-width="2"/>`;
}

export default {
    id: 'garden',
    defs,

    /** A golden straw skep with a dark entrance and two bees. */
    fixed() {
        return svg(`
            <ellipse cx="50" cy="86" rx="32" ry="5" fill="#7A5A1E" opacity="0.25"/>
            <path d="M18 84 C18 50 30 18 50 16 C70 18 82 50 82 84 Z" fill="url(#garden-skep)" stroke="#7A4E12" stroke-width="3" stroke-linejoin="round"/>
            <g fill="none" stroke="#9C6618" stroke-width="2.5" stroke-linecap="round">
                <path d="M37 28 Q50 33 63 28"/>
                <path d="M28 42 Q50 49 72 42"/>
                <path d="M22 57 Q50 65 78 57"/>
                <path d="M19 72 Q50 80 81 72"/>
            </g>
            <path d="M40 84 L40 76 A10 10 0 0 1 60 76 L60 84 Z" fill="#3B2410"/>
            <ellipse cx="38" cy="30" rx="5" ry="8" fill="#FFF3C4" opacity="0.6" transform="rotate(25 38 30)"/>
            <g transform="translate(80 22)">
                <ellipse cx="-2" cy="-6" rx="5" ry="4" fill="#FFFFFF" stroke="${OUTLINE}" stroke-width="1.5" opacity="0.95"/>
                <ellipse cx="0" cy="0" rx="7" ry="5" fill="#F9C22E" stroke="${OUTLINE}" stroke-width="2"/>
                <path d="M-1 -4.5 V4.5 M3 -4 V4" stroke="${OUTLINE}" stroke-width="2"/>
            </g>
            <g transform="translate(14 40) scale(0.75)">
                <ellipse cx="2" cy="-6" rx="5" ry="4" fill="#FFFFFF" stroke="${OUTLINE}" stroke-width="1.5" opacity="0.95"/>
                <ellipse cx="0" cy="0" rx="7" ry="5" fill="#F9C22E" stroke="${OUTLINE}" stroke-width="2"/>
                <path d="M1 -4.5 V4.5 M-3 -4 V4" stroke="${OUTLINE}" stroke-width="2"/>
            </g>`);
    },

    /** A five-petal flower with stem and leaf; wilted when bad. */
    single({ bad = false, ghost = false, variant = 0 } = {}) {
        const className = ghost ? 'ghost' : '';
        if (bad) {
            return svg(
                `<path d="M50 92 C50 70 52 48 62 34 C70 24 76 30 74 42" fill="none" stroke="#8A7A4A" stroke-width="5" stroke-linecap="round"/>
                <path d="M50 76 C40 72 32 76 28 84 C38 86 46 84 50 76 Z" fill="#A89A5E" stroke="#6E6234" stroke-width="2.5"/>
                <g transform="translate(72 52) rotate(160)">${petals(0, 0, 9, 11, BAD, 2.5)}</g>
                <ellipse cx="28" cy="58" rx="6" ry="9" fill="${BAD.fill}" stroke="${BAD.edge}" stroke-width="2.5" transform="rotate(-40 28 58)"/>
                <ellipse cx="84" cy="88" rx="7" ry="4" fill="${BAD.fill}" stroke="${BAD.edge}" stroke-width="2" transform="rotate(15 84 88)"/>`,
                { className },
            );
        }
        const color = PETALS[variant % 3];
        return svg(
            `<path d="M50 92 L50 50" stroke="#3F8A3A" stroke-width="5" stroke-linecap="round"/>
            <path d="M50 76 C58 66 70 64 78 68 C72 78 60 82 50 76 Z" fill="#7CC15A" stroke="#2F6B2A" stroke-width="2.5"/>
            ${petals(50, 36, 12, 15, color, 3)}`,
            { className },
        );
    },

    /** A wooden planter box seen from above, flowers and leaves in the soil; wilted when bad. */
    double({ bad = false, vertical = false, variant = 0 } = {}) {
        const rim = bad ? '#A6927E' : '#C68650';
        const edge = bad ? '#5E4E40' : '#6B3F1C';
        let plants = leaves(72, 50, bad) + leaves(128, 50, bad);
        if (bad) {
            plants += `<path d="M30 40 L44 52 L38 62 M150 36 L160 50 L172 56 M96 64 L108 58" fill="none" stroke="#7A6A52" stroke-width="2" stroke-linecap="round"/>
                <g transform="rotate(30 44 50)">${petals(44, 50, 7, 7, BAD, 2)}</g>
                <circle cx="100" cy="50" r="7" fill="${BAD.center}" stroke="${BAD.edge}" stroke-width="2"/>
                <ellipse cx="111" cy="58" rx="6" ry="4" fill="${BAD.fill}" stroke="${BAD.edge}" stroke-width="2"/>
                <g transform="rotate(-20 156 50)">${petals(156, 50, 7, 7, BAD, 2)}</g>
                <ellipse cx="176" cy="88" rx="7" ry="4" fill="${BAD.fill}" stroke="${BAD.edge}" stroke-width="2"/>`;
        } else {
            plants += petals(44, 50, 9, 11, PETALS[variant % 3], 2.5)
                + petals(100, 50, 9, 11, PETALS[(variant + 1) % 3], 2.5)
                + petals(156, 50, 9, 11, PETALS[(variant + 2) % 3], 2.5);
        }
        return doubleSvg(
            `<rect x="6" y="10" width="188" height="80" rx="9" fill="${rim}" stroke="${edge}" stroke-width="3"/>
            <path d="M6 10 L20 22 M194 10 L180 22 M6 90 L20 78 M194 90 L180 78" stroke="${edge}" stroke-width="2" opacity="0.6"/>
            <rect x="18" y="21" width="164" height="58" rx="4" fill="${bad ? '#DCD0B6' : '#7A5434'}" stroke="${edge}" stroke-width="2.5"/>
            ${plants}`,
            vertical,
        );
    },

    /** A seed (a pebble-like oval). */
    dot({ large = false } = {}) {
        if (large) {
            return svg(`<ellipse cx="50" cy="52" rx="20" ry="26" fill="#B88A5A" stroke="#5A3E22" stroke-width="4" transform="rotate(-20 50 52)"/>
                <path d="M46 36 Q40 50 46 66" fill="none" stroke="#5A3E22" stroke-width="3" stroke-linecap="round" opacity="0.6"/>`);
        }
        return svg(`<ellipse cx="50" cy="50" rx="8" ry="11" fill="#8A6038" stroke="#4A3018" stroke-width="2" transform="rotate(-20 50 50)"/>`);
    },

    /** Soft clouds near the top and faint petals drifting across the meadow. */
    backdrop() {
        const rand = seededRandom(0x6a7d3e);
        let out = '';
        for (let i = 0; i < 5; i++) {
            const x = 80 + i * 330 + rand() * 120;
            const y = 70 + rand() * 160;
            const s = 0.8 + rand() * 0.7;
            out += `<g class="garden-cloud" style="--drift: ${40 + i * 9}s"><g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})">
                <ellipse cx="0" cy="0" rx="70" ry="22"/><ellipse cx="-25" cy="-14" rx="32" ry="22"/><ellipse cx="22" cy="-20" rx="38" ry="28"/></g></g>`;
        }
        const colors = ['#F48FB1', '#FFFFFF', '#F8BBD0', '#FFE082'];
        for (let i = 0; i < 26; i++) {
            const x = rand() * 1600;
            const y = 120 + rand() * 760;
            const r = (rand() * 360).toFixed(0);
            out += `<g class="garden-petal" style="--drift: ${14 + (i % 6) * 4}s; --delay: -${(rand() * 20).toFixed(1)}s"><ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="7" ry="4" fill="${colors[i % 4]}" transform="rotate(${r} ${x.toFixed(0)} ${y.toFixed(0)})"/></g>`;
        }
        return backdropSvg(out);
    },
};
