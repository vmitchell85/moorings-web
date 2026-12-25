import { svg, doubleSvg, backdropSvg, seededRandom } from './shared.js';

/** Scoops: an ice cream parlor. Carts are striped umbrellas, singles are cones, doubles are banana splits. */

const INK = '#4A2C22';

// Flavor by variant: strawberry, mint chip, chocolate.
const FLAVORS = [
    { fill: '#F25C8A', shade: '#D93A6C', line: '#9E2348', face: INK, chips: null },
    { fill: '#3FC48F', shade: '#25A574', line: '#1A6E4E', face: INK, chips: '#4A2C22' },
    { fill: '#8A5236', shade: '#6E3C24', line: '#3A1E12', face: '#FFF3D6', chips: null },
];
const VANILLA = { fill: '#FFF0C2', shade: '#F2D98E', line: '#A8823A' };

const defs = `
<clipPath id="scoops-cone-clip"><path d="M30 50 L70 50 L50 94 Z"/></clipPath>
<clipPath id="scoops-cone-bad-clip"><path d="M31 54 L69 54 L50 90 Z"/></clipPath>
<radialGradient id="scoops-shine" cx="0.35" cy="0.3" r="0.6"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
<linearGradient id="scoops-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F4FBFE"/><stop offset="1" stop-color="#BFE2F0"/></linearGradient>`;

const crosshatch = (clip, top, bottom) => {
    let lines = '';
    for (let x = 10; x <= 90; x += 9) {
        lines += `<line x1="${x}" y1="${top}" x2="${x + 36}" y2="${bottom}"/><line x1="${x + 36}" y1="${top}" x2="${x}" y2="${bottom}"/>`;
    }
    return `<g clip-path="url(#${clip})" stroke="#A8692E" stroke-width="2.2" stroke-linecap="round">${lines}</g>`;
};

function cone(bad) {
    const d = bad ? 'M31 54 L69 54 L50 90 Z' : 'M30 50 L70 50 L50 94 Z';
    return `<path d="${d}" fill="#EBB46A"/>${crosshatch(bad ? 'scoops-cone-bad-clip' : 'scoops-cone-clip', bad ? 54 : 50, bad ? 90 : 94)}
        <path d="${d}" fill="none" stroke="#7A4A22" stroke-width="3" stroke-linejoin="round"/>`;
}

function chips(f, spots) {
    if (!f.chips) return '';
    return spots.map(([x, y, a]) => `<rect x="${x - 3}" y="${y - 1.8}" width="6" height="3.6" rx="1.4" fill="${f.chips}" transform="rotate(${a} ${x} ${y})"/>`).join('');
}

function singleArt(bad, variant) {
    const f = FLAVORS[variant % 3] ?? FLAVORS[0];
    if (!bad) {
        return `${cone(false)}
            <path d="M27 52 C20 42 24 22 40 16 C46 13 54 13 60 16 C76 22 80 42 73 52 Q68 59 62 54 Q56 60 50 54 Q44 60 38 54 Q32 59 27 52 Z" fill="${f.fill}" stroke="${f.line}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M30 48 Q36 54 41 50 Q47 55 52 50 Q58 55 63 50 Q68 53 71 47" fill="none" stroke="${f.shade}" stroke-width="2.5" stroke-linecap="round"/>
            <ellipse cx="41" cy="27" rx="9" ry="6" fill="url(#scoops-shine)"/>
            ${chips(f, [[37, 38, 20], [62, 30, -30], [56, 43, 60], [46, 22, -10]])}
            <circle cx="43" cy="36" r="2.6" fill="${f.face}"/><circle cx="57" cy="36" r="2.6" fill="${f.face}"/>
            <path d="M45.5 41.5 Q50 45.5 54.5 41.5" fill="none" stroke="${f.face}" stroke-width="2.2" stroke-linecap="round"/>`;
    }
    // Melted: the scoop slumps over the cone, drips run down and a puddle spreads below.
    return `<ellipse cx="50" cy="91" rx="30" ry="6" fill="${f.fill}" stroke="${f.line}" stroke-width="2.5"/>
        ${cone(true)}
        <path d="M20 58 C18 46 32 37 50 37 C68 37 82 46 80 58 C80 61 77 62 75 61 L75 73 C75 78 69 78 69 73 L69 62 C64 63 60 63 57 62 L57 83 C57 89 49 89 49 83 L49 62 C44 63 39 63 36 62 L36 69 C36 74 30 74 30 69 L30 62 C25 63 20 62 20 58 Z" fill="${f.fill}" stroke="${f.line}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="40" cy="44" rx="8" ry="3.5" fill="url(#scoops-shine)"/>
        ${chips(f, [[33, 52, 30], [66, 48, -20], [53, 56, 70]])}
        <path d="M39 48 L45 51 M61 48 L55 51" stroke="${f.face}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M45 57.5 Q50 53.5 55 57.5" fill="none" stroke="${f.face}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M84 26 C87 31 88 34 84 35 C80 34 81 31 84 26 Z" fill="#9AD8F5" stroke="#3E8BB0" stroke-width="1.5"/>`;
}

/** A wobbly melted blob around (cx, cy), stable for a given seed. */
function blob(cx, cy, r, seed) {
    const rand = seededRandom(seed);
    const pts = [];
    for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const rr = r * (0.82 + rand() * 0.36);
        pts.push([cx + Math.cos(a) * rr * 1.15, cy + Math.sin(a) * rr * 0.85]);
    }
    const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    let d = `M${mid(pts[9], pts[0]).map((n) => n.toFixed(1)).join(' ')}`;
    for (let i = 0; i < 10; i++) {
        const m = mid(pts[i], pts[(i + 1) % 10]);
        d += ` Q${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
    }
    return `${d} Z`;
}

function doubleArt(bad, variant) {
    const order = [FLAVORS[2], VANILLA, FLAVORS[0]];
    if ((variant ?? 0) % 3 === 2) order.reverse();
    const dish = `<path d="M8 50 C8 20 50 12 100 12 C150 12 192 20 192 50 C192 80 150 88 100 88 C50 88 8 80 8 50 Z" fill="url(#scoops-glass)" stroke="#4F8FA8" stroke-width="3.5"/>
        <path d="M18 50 C18 27 55 21 100 21 C145 21 182 27 182 50 C182 73 145 79 100 79 C55 79 18 73 18 50 Z" fill="none" stroke="#FFFFFF" stroke-width="2.5" opacity="0.85"/>`;
    const bananas = `<path d="M30 36 C48 16 152 16 170 36 C152 27 48 27 30 36 Z" fill="#FFE07A" stroke="#B98A12" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M30 64 C48 84 152 84 170 64 C152 73 48 73 30 64 Z" fill="#FFE07A" stroke="#B98A12" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M26 36 L31 34 M174 36 L169 34 M26 64 L31 66 M174 64 L169 66" stroke="#6B4A12" stroke-width="3" stroke-linecap="round"/>`;
    if (!bad) {
        const scoops = order
            .map((f, i) => {
                const cx = 58 + i * 42;
                return `<circle cx="${cx}" cy="50" r="19" fill="${f.fill}" stroke="${f.line}" stroke-width="3"/>
                    <ellipse cx="${cx - 6}" cy="${43}" rx="7" ry="5" fill="url(#scoops-shine)"/>`;
            })
            .join('');
        return `${dish}${bananas}${scoops}
            <path d="M44 56 Q52 48 60 56 T76 56 M86 46 Q94 54 102 46 T118 46 M128 56 Q136 48 144 56 T158 54" fill="none" stroke="#5A3020" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/>
            <path d="M104 41 C108 30 116 26 122 25" fill="none" stroke="#3D6B21" stroke-width="2.6" stroke-linecap="round"/>
            <circle cx="102" cy="45" r="9" fill="#E3263F" stroke="#8C1022" stroke-width="2.5"/>
            <circle cx="99" cy="42" r="2.6" fill="#FFFFFF" opacity="0.8"/>`;
    }
    // Melted: the scoops spread into a soup, drip over the rim into a puddle, and the cherry slides off.
    const melts = order
        .map((f, i) => {
            const cx = 58 + i * 42;
            const dx = cx + (i - 1) * 4;
            return `<path d="${blob(cx, 52, 23, 11 + i * 7)}" fill="${f.fill}" stroke="${f.line}" stroke-width="3" stroke-linejoin="round"/>
                <path d="M${dx - 5} 66 L${dx - 5} 90 C${dx - 5} 97 ${dx + 5} 97 ${dx + 5} 90 L${dx + 5} 66 Z" fill="${f.fill}" stroke="${f.line}" stroke-width="2.5"/>
                <rect x="${dx - 3.6}" y="62" width="7.2" height="8" fill="${f.fill}"/>`;
        })
        .join('');
    return `<ellipse cx="100" cy="94" rx="70" ry="5" fill="${order[1].fill}" stroke="${order[1].line}" stroke-width="2" opacity="0.9"/>
        ${dish}${bananas}${melts}
        <path d="M60 46 L66 49 M80 46 L74 49 M64 58 Q70 54 76 58" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M128 46 L134 49 M148 46 L142 49 M132 58 Q138 54 144 58" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M186 20 C190 12 194 9 198 8" fill="none" stroke="#3D6B21" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="184" cy="24" r="8" fill="#E3263F" stroke="#8C1022" stroke-width="2.5"/>`;
}

export default {
    id: 'scoops',
    defs,

    /** An ice cream cart from above: a round striped umbrella with a knob, the cart peeking out below. */
    fixed() {
        const n = 8;
        const r = 38;
        const pt = (i, rr = r) => {
            const a = (i / n) * Math.PI * 2 - Math.PI / 2;
            return [50 + Math.cos(a) * rr, 50 + Math.sin(a) * rr];
        };
        let wedges = '';
        let edge = '';
        for (let i = 0; i < n; i++) {
            const [x1, y1] = pt(i);
            const [x2, y2] = pt(i + 1);
            const [mx, my] = pt(i + 0.5, r * 0.9);
            const seg = `L${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
            wedges += `<path d="M50 50 ${seg} Z" fill="${i % 2 ? '#FFFFFF' : '#F4769B'}"/>`;
            edge += i === 0 ? `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}` : ` Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        }
        let ribs = '';
        for (let i = 0; i < n; i++) {
            const [x, y] = pt(i);
            ribs += `<line x1="50" y1="50" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`;
        }
        return svg(`
            <rect x="14" y="58" width="72" height="34" rx="7" fill="#FFFFFF" stroke="#B5677E" stroke-width="2.5"/>
            <rect x="14" y="80" width="72" height="12" rx="4" fill="#9FE0C4" stroke="#B5677E" stroke-width="2.5"/>
            <circle cx="22" cy="93" r="4.5" fill="${INK}"/><circle cx="78" cy="93" r="4.5" fill="${INK}"/>
            <ellipse cx="51" cy="54" rx="37" ry="35" fill="#4A2C22" opacity="0.12"/>
            ${wedges}
            <g stroke="#D45079" stroke-width="1.4" opacity="0.7">${ribs}</g>
            <path d="${edge} Z" fill="none" stroke="#B5355E" stroke-width="3" stroke-linejoin="round"/>
            <circle cx="50" cy="50" r="6" fill="#FFE07A" stroke="#9E6A12" stroke-width="2.5"/>
            <circle cx="48.4" cy="48.4" r="1.8" fill="#FFFFFF"/>`);
    },

    single({ bad = false, ghost = false, variant = 0 } = {}) {
        return svg(singleArt(bad, variant), { className: ghost ? 'ghost' : '' });
    },

    double({ bad = false, vertical = false, variant = 0 } = {}) {
        return doubleSvg(doubleArt(bad, variant), vertical);
    },

    /** A chocolate chip. */
    dot({ large = false } = {}) {
        const s = large ? 2.3 : 1;
        return svg(`<g transform="translate(50 52) scale(${s})">
            <path d="M0 -12 C3 -6 10 -1 10 5 C10 10 5 12 0 12 C-5 12 -10 10 -10 5 C-10 -1 -3 -6 0 -12 Z" fill="#5A3424" stroke="#2E1810" stroke-width="${large ? 1.2 : 2}"/>
            <path d="M-2 -5 C-4 -2 -6 1 -6 4" fill="none" stroke="#FFFFFF" stroke-width="${large ? 1.4 : 2}" stroke-linecap="round" opacity="0.55"/></g>`);
    },

    /** Faint sprinkles scattered over a pastel gradient. */
    backdrop() {
        const rand = seededRandom(2026);
        const colors = ['#F25C8A', '#3FC48F', '#FFC233', '#7AB8F5', '#B98AF0', '#8A5236'];
        let sprinkles = '';
        for (let i = 0; i < 140; i++) {
            const x = (rand() * 1600).toFixed(0);
            const y = (rand() * 900).toFixed(0);
            const a = (rand() * 180).toFixed(0);
            const c = colors[Math.floor(rand() * colors.length)];
            sprinkles += `<rect x="${x}" y="${y}" width="16" height="5" rx="2.5" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`;
        }
        return backdropSvg(`<g opacity="0.22">${sprinkles}</g>`);
    },
};
