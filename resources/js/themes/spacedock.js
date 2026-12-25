import { svg, doubleSvg, seededRandom, backdropSvg } from './shared.js';

const defs = `
<radialGradient id="spacedock-planet" cx="0.36" cy="0.32" r="0.75"><stop offset="0" stop-color="#FF8BE8"/><stop offset="0.55" stop-color="#B02BD0"/><stop offset="1" stop-color="#3A0F66"/></radialGradient>
<linearGradient id="spacedock-hull" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B9BEDA"/><stop offset="0.5" stop-color="#FFFFFF"/><stop offset="1" stop-color="#A9AECF"/></linearGradient>
<linearGradient id="spacedock-hull-v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#A9AECF"/></linearGradient>
<linearGradient id="spacedock-hull-bad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C0182F"/><stop offset="0.5" stop-color="#FF6B7D"/><stop offset="1" stop-color="#B01530"/></linearGradient>
<radialGradient id="spacedock-flame" cx="0.5" cy="0.3" r="0.7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.35" stop-color="#7BF6FF"/><stop offset="1" stop-color="#00C2E0" stop-opacity="0"/></radialGradient>
<radialGradient id="spacedock-flame-bad" cx="0.5" cy="0.3" r="0.7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.35" stop-color="#FF8A3D"/><stop offset="1" stop-color="#FF2A44" stop-opacity="0"/></radialGradient>
<radialGradient id="spacedock-flame-x" cx="0.3" cy="0.5" r="0.7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.35" stop-color="#7BF6FF"/><stop offset="1" stop-color="#00C2E0" stop-opacity="0"/></radialGradient>
<radialGradient id="spacedock-flame-x-bad" cx="0.3" cy="0.5" r="0.7"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.35" stop-color="#FF8A3D"/><stop offset="1" stop-color="#FF2A44" stop-opacity="0"/></radialGradient>
<clipPath id="spacedock-planet-clip"><circle cx="50" cy="50" r="22"/></clipPath>`;

const INK = '#1A0F33';
const BAD_INK = '#6B0018';
/** Wing / pod accent per variant: neon cyan, magenta, lime. */
const ACCENTS = ['#13D6F0', '#F03CC8', '#8EE62B'];

const ink = (bad) => (bad ? BAD_INK : INK);
const hull = (bad) => (bad ? 'url(#spacedock-hull-bad)' : 'url(#spacedock-hull)');
const accent = (bad, variant) => (bad ? '#E0203F' : ACCENTS[variant % 3] ?? ACCENTS[0]);

/** Red alert: a pulsing broken shield ring plus jagged sparks. */
function alertRing(cx, cy, rx, ry) {
    return `<ellipse class="spacedock-alert" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#FF1F3D" stroke-width="4.5" stroke-dasharray="14 7" stroke-linecap="round"/>`;
}

function sparks(points) {
    return points
        .map(
            ([x, y]) =>
                `<path d="M${x} ${y - 7} L${x + 2} ${y - 2} L${x + 7} ${y} L${x + 2} ${y + 2} L${x} ${y + 7} L${x - 2} ${y + 2} L${x - 7} ${y} L${x - 2} ${y - 2} Z" fill="#FFE14D" stroke="#FF1F3D" stroke-width="1.5" stroke-linejoin="round"/>`,
        )
        .join('');
}

export default {
    id: 'spacedock',
    defs,

    /** A ringed magenta planet with craters. */
    fixed() {
        return svg(`
            <ellipse cx="50" cy="50" rx="42" ry="13" transform="rotate(-20 50 50)" fill="none" stroke="${INK}" stroke-width="8"/>
            <ellipse cx="50" cy="50" rx="42" ry="13" transform="rotate(-20 50 50)" fill="none" stroke="#13D6F0" stroke-width="4"/>
            <circle cx="50" cy="50" r="22" fill="url(#spacedock-planet)" stroke="${INK}" stroke-width="3"/>
            <g clip-path="url(#spacedock-planet-clip)">
                <circle cx="58" cy="58" r="5" fill="#6A1C9A" opacity="0.7"/>
                <circle cx="41" cy="61" r="3" fill="#6A1C9A" opacity="0.6"/>
                <circle cx="62" cy="42" r="2.6" fill="#6A1C9A" opacity="0.5"/>
            </g>
            <ellipse cx="42" cy="40" rx="6" ry="3.5" fill="#FFFFFF" opacity="0.6"/>
            <path d="M10.5 64.4 A42 13 -20 0 0 89.5 35.6" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
            <path d="M10.5 64.4 A42 13 -20 0 0 89.5 35.6" fill="none" stroke="#13D6F0" stroke-width="4" stroke-linecap="round"/>`);
    },

    /** A small fighter seen from above, nose up. */
    single({ bad = false, ghost = false, variant = 0 } = {}) {
        const a = accent(bad, variant);
        return svg(
            `${bad ? alertRing(50, 50, 45, 45) : ''}
            <ellipse cx="50" cy="86" rx="8" ry="11" fill="url(#spacedock-flame${bad ? '-bad' : ''})"/>
            <path d="M44 56 L16 74 L18 82 L44 76 Z M56 56 L84 74 L82 82 L56 76 Z" fill="${a}" stroke="${ink(bad)}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M50 10 C58 22 61 40 61 60 L60 80 L40 80 L39 60 C39 40 42 22 50 10 Z" fill="${hull(bad)}" stroke="${ink(bad)}" stroke-width="3" stroke-linejoin="round"/>
            <rect x="43" y="78" width="14" height="6" rx="1.5" fill="#3B3360" stroke="${ink(bad)}" stroke-width="2"/>
            <ellipse cx="50" cy="38" rx="5.5" ry="9" fill="${bad ? '#FFD0D6' : '#2B1F5C'}" stroke="${ink(bad)}" stroke-width="2"/>
            <ellipse cx="48.5" cy="35" rx="1.8" ry="3.5" fill="#FFFFFF" opacity="0.8"/>
            <rect x="46.5" y="55" width="7" height="14" rx="2" fill="${a}"/>
            ${bad ? sparks([[18, 22], [82, 28]]) : ''}`,
            { className: ghost ? 'ghost' : '' },
        );
    },

    /** A cargo freighter: cockpit module on the left, three container pods, engines glowing on the right. */
    double({ bad = false, vertical = false, variant = 0 } = {}) {
        const a = accent(bad, variant);
        const pods = [62, 96, 130]
            .map(
                (x, i) =>
                    `<rect x="${x}" y="23" width="30" height="54" rx="4" fill="${i === 1 ? a : hull(bad)}" stroke="${ink(bad)}" stroke-width="3"/>
                    <line x1="${x + 10}" y1="27" x2="${x + 10}" y2="73" stroke="${ink(bad)}" stroke-opacity="0.35" stroke-width="2"/>
                    <line x1="${x + 20}" y1="27" x2="${x + 20}" y2="73" stroke="${ink(bad)}" stroke-opacity="0.35" stroke-width="2"/>`,
            )
            .join('');
        return doubleSvg(
            `${bad ? alertRing(100, 50, 96, 46) : ''}
            <ellipse cx="189" cy="36" rx="12" ry="8" fill="url(#spacedock-flame-x${bad ? '-bad' : ''})"/>
            <ellipse cx="189" cy="64" rx="12" ry="8" fill="url(#spacedock-flame-x${bad ? '-bad' : ''})"/>
            <rect x="40" y="44" width="130" height="12" fill="#5A5384" stroke="${ink(bad)}" stroke-width="3"/>
            <path d="M162 26 L178 29 L178 44 L162 44 Z M162 56 L178 56 L178 71 L162 74 Z" fill="#3B3360" stroke="${ink(bad)}" stroke-width="3" stroke-linejoin="round"/>
            ${pods}
            <path d="M8 50 C8 31 22 19 40 19 L55 19 L55 81 L40 81 C22 81 8 69 8 50 Z" fill="${hull(bad)}" stroke="${ink(bad)}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M17 50 C17 38 24 30 34 30 L39 30 L39 70 L34 70 C24 70 17 62 17 50 Z" fill="${bad ? '#FFD0D6' : '#2B1F5C'}" stroke="${ink(bad)}" stroke-width="2"/>
            <ellipse cx="28" cy="43" rx="3.5" ry="2" fill="#FFFFFF" opacity="0.8"/>
            <rect x="44" y="26" width="6" height="48" rx="2" fill="${a}"/>
            ${bad ? sparks([[34, 14], [150, 86], [112, 14]]) : ''}`,
            vertical,
        );
    },

    /** A four-point star blip. */
    dot({ large = false } = {}) {
        if (large) {
            return svg(`
                <circle cx="50" cy="50" r="30" fill="#13D6F0" opacity="0.25"/>
                <path d="M50 14 L57 43 L86 50 L57 57 L50 86 L43 57 L14 50 L43 43 Z" fill="#F2FDFF"/>`);
        }
        return svg(`<path d="M50 34 L54 46 L66 50 L54 54 L50 66 L46 54 L34 50 L46 46 Z" fill="#5B2A99"/>`);
    },

    /** Deep space: a faint magenta/cyan nebula and a few hundred twinkling stars. */
    backdrop() {
        const random = seededRandom(1977);
        let stars = '';
        for (let i = 0; i < 260; i++) {
            const x = (random() * 1600).toFixed(1);
            const y = (random() * 900).toFixed(1);
            const r = (0.6 + random() * random() * 2).toFixed(2);
            const opacity = (0.25 + random() * 0.55).toFixed(2);
            const tint = random() < 0.12 ? '#7BF6FF' : random() < 0.08 ? '#FF9BEA' : '#FFFFFF';
            const twinkle = random() < 0.35;
            stars += `<circle${twinkle ? ` class="spacedock-twinkle" style="--tw: ${(2.5 + random() * 4).toFixed(1)}s; --td: ${(-random() * 6).toFixed(1)}s"` : ''} cx="${x}" cy="${y}" r="${r}" fill="${tint}" opacity="${opacity}"/>`;
        }
        return backdropSvg(`
            <defs>
                <radialGradient id="spacedock-nebula-a"><stop offset="0" stop-color="#C02BD8" stop-opacity="0.28"/><stop offset="1" stop-color="#C02BD8" stop-opacity="0"/></radialGradient>
                <radialGradient id="spacedock-nebula-b"><stop offset="0" stop-color="#13D6F0" stop-opacity="0.16"/><stop offset="1" stop-color="#13D6F0" stop-opacity="0"/></radialGradient>
            </defs>
            <ellipse cx="1150" cy="260" rx="620" ry="300" fill="url(#spacedock-nebula-a)" transform="rotate(-18 1150 260)"/>
            <ellipse cx="380" cy="680" rx="560" ry="260" fill="url(#spacedock-nebula-b)" transform="rotate(14 380 680)"/>
            <ellipse cx="800" cy="480" rx="420" ry="160" fill="url(#spacedock-nebula-a)" opacity="0.5" transform="rotate(-8 800 480)"/>
            ${stars}`);
    },
};
