import { svg, doubleSvg, seededRandom, backdropSvg } from './shared.js';

const defs = `
<linearGradient id="campsite-canvas" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4A646"/><stop offset="1" stop-color="#D9692A"/></linearGradient>
<radialGradient id="campsite-glow" cx="0.5" cy="0.62" r="0.5"><stop offset="0" stop-color="#FFC94A" stop-opacity="0.75"/><stop offset="0.6" stop-color="#FF8A2A" stop-opacity="0.25"/><stop offset="1" stop-color="#FF8A2A" stop-opacity="0"/></radialGradient>
<radialGradient id="campsite-ember" cx="0.5" cy="0.6" r="0.5"><stop offset="0" stop-color="#B8321F" stop-opacity="0.5"/><stop offset="1" stop-color="#B8321F" stop-opacity="0"/></radialGradient>
<linearGradient id="campsite-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C98A4B"/><stop offset="1" stop-color="#8E5427"/></linearGradient>
<linearGradient id="campsite-wood-bad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E5675A"/><stop offset="1" stop-color="#A2281C"/></linearGradient>
<linearGradient id="campsite-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8683A"/><stop offset="1" stop-color="#6E3F1E"/></linearGradient>`;

const OUTLINE = '#3B2412';

/** Stones and crossed logs shared by the lit and the smoking fire. */
function hearth(bad) {
    const stone = bad ? '#7A7F7C' : '#9AA19B';
    const stones = [
        [22, 80], [34, 86], [50, 88], [66, 86], [78, 80],
    ]
        .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="6" fill="${stone}" stroke="#3F4542" stroke-width="2"/>`)
        .join('');
    const log = bad ? '#5E3A1E' : '#8E5427';
    return `
        <g stroke="${OUTLINE}" stroke-width="2.5" stroke-linejoin="round">
            <rect x="20" y="66" width="60" height="11" rx="5.5" fill="${log}" transform="rotate(-16 50 72)"/>
            <rect x="20" y="66" width="60" height="11" rx="5.5" fill="${log}" transform="rotate(16 50 72)"/>
        </g>
        <circle cx="25" cy="64" r="3" fill="#E7C08F" transform="rotate(-16 50 72)"/>
        <circle cx="75" cy="64" r="3" fill="#E7C08F" transform="rotate(16 50 72)"/>
        ${stones}`;
}

export default {
    id: 'campsite',
    defs,

    /** An orange A-frame tent with its flap tied back and two guy lines staked out. */
    fixed() {
        return svg(`
            <ellipse cx="50" cy="84" rx="42" ry="5" fill="#5A4A2A" opacity="0.25"/>
            <g stroke="#5A3A1C" stroke-width="1.8" stroke-linecap="round">
                <line x1="50" y1="15" x2="7" y2="84"/>
                <line x1="50" y1="15" x2="93" y2="84"/>
            </g>
            <path d="M5 86 L10 80 M95 86 L90 80" stroke="#5A3A1C" stroke-width="3" stroke-linecap="round"/>
            <path d="M50 15 L84 82 L16 82 Z" fill="url(#campsite-canvas)" stroke="#7A3A12" stroke-width="3" stroke-linejoin="round"/>
            <path d="M50 30 L63 82 L37 82 Z" fill="#3A2414"/>
            <path d="M50 30 L37 82 L28 82 Z" fill="#F7C27A" stroke="#7A3A12" stroke-width="2" stroke-linejoin="round"/>
            <path d="M50 30 L63 82 L72 68 Z" fill="#E88C3E" stroke="#7A3A12" stroke-width="2" stroke-linejoin="round"/>
            <line x1="50" y1="11" x2="50" y2="22" stroke="#5A3A1C" stroke-width="3" stroke-linecap="round"/>`);
    },

    /** A campfire with layered flames; when it breaks a rule it has smoked out to grey puffs and dim embers. */
    single({ bad = false, ghost = false } = {}) {
        const inner = bad
            ? `<circle cx="50" cy="72" r="34" fill="url(#campsite-ember)"/>
               <g fill="#8C918F" stroke="#4E5452" stroke-width="2">
                   <circle cx="44" cy="52" r="9"/>
                   <circle cx="56" cy="38" r="11"/>
                   <circle cx="44" cy="22" r="8"/>
                   <circle cx="60" cy="15" r="6"/>
               </g>
               ${hearth(true)}
               <g fill="#C0391F"><circle cx="42" cy="70" r="3"/><circle cx="52" cy="67" r="2.5"/><circle cx="58" cy="73" r="3"/></g>`
            : `<circle cx="50" cy="60" r="44" fill="url(#campsite-glow)"/>
               ${hearth(false)}
               <path d="M50 14 C62 30 72 42 70 58 C68 70 60 76 50 76 C40 76 32 70 30 58 C28 46 38 40 40 28 C44 36 46 40 48 42 C48 32 48 22 50 14 Z" fill="#E3402A" stroke="#8C2414" stroke-width="2.5" stroke-linejoin="round"/>
               <path d="M50 30 C58 42 64 50 62 60 C61 68 56 72 50 72 C44 72 39 68 38 60 C37 52 43 47 45 40 C47 46 48 48 49 49 C49 42 49 36 50 30 Z" fill="#FF9A2E"/>
               <path d="M50 46 C55 54 57 58 56 63 C55 68 53 70 50 70 C47 70 45 68 44 63 C43 58 47 54 50 46 Z" fill="#FFE35A"/>`;
        return svg(inner, { className: ghost ? 'ghost' : '' });
    },

    /** A wooden canoe from above with two seats and two paddles; a broken one turns red and tips over with a splash. */
    double({ bad = false, vertical = false } = {}) {
        const rim = bad ? '#7A1A12' : OUTLINE;
        const hull = `
            <path d="M6 50 C30 24 70 20 100 20 C130 20 170 24 194 50 C170 76 130 80 100 80 C70 80 30 76 6 50 Z" fill="${bad ? 'url(#campsite-wood-bad)' : 'url(#campsite-wood)'}" stroke="${rim}" stroke-width="3" stroke-linejoin="round"/>
            <path d="M22 50 C42 32 72 29 100 29 C128 29 158 32 178 50 C158 68 128 71 100 71 C72 71 42 68 22 50 Z" fill="${bad ? '#F6C7BC' : '#E9C08A'}"/>
            <g stroke="${bad ? '#D88C80' : '#C7965C'}" stroke-width="1.5">
                <line x1="40" y1="44" x2="160" y2="44"/><line x1="40" y1="56" x2="160" y2="56"/>
            </g>
            <rect x="58" y="30" width="10" height="40" rx="2" fill="${bad ? '#A2281C' : '#7A4520'}"/>
            <rect x="132" y="30" width="10" height="40" rx="2" fill="${bad ? '#A2281C' : '#7A4520'}"/>
            <g stroke="${rim}" stroke-width="2" stroke-linejoin="round">
                <line x1="44" y1="66" x2="98" y2="38" stroke="${bad ? '#7A1A12' : '#5A3417'}" stroke-width="4" stroke-linecap="round"/>
                <path d="M96 39 C102 32 114 30 116 34 C118 38 108 44 100 45 Z" fill="${bad ? '#E5675A' : '#D9A060'}"/>
                <line x1="106" y1="62" x2="160" y2="36" stroke="${bad ? '#7A1A12' : '#5A3417'}" stroke-width="4" stroke-linecap="round"/>
                <path d="M108 61 C102 68 90 70 88 66 C86 62 96 56 104 55 Z" fill="${bad ? '#E5675A' : '#D9A060'}"/>
            </g>`;
        if (!bad) return doubleSvg(hull, vertical);
        return doubleSvg(
            `<g fill="none" stroke="#3E8AB0" stroke-width="3" stroke-linecap="round">
                <path d="M150 90 C160 84 172 84 182 90"/><path d="M18 14 C28 8 40 8 50 14"/>
             </g>
             <g fill="#5BA7CF" stroke="#2E6F8F" stroke-width="1.5">
                <circle cx="186" cy="20" r="5"/><circle cx="174" cy="10" r="3.5"/><circle cx="194" cy="34" r="3"/>
             </g>
             <g transform="rotate(-11 100 50) translate(10 5) scale(0.9)">${hull}</g>`,
            vertical,
        );
    },

    /** A pine cone: a small one marks an empty square, a large one is the dock icon. */
    dot({ large = false } = {}) {
        const s = large ? 1 : 0.42;
        return svg(`
            <g transform="translate(50 50) scale(${s}) translate(-50 -50)">
                <path d="M50 8 L50 16" stroke="#4E7A2E" stroke-width="5" stroke-linecap="round"/>
                <path d="M50 14 C68 18 78 40 74 62 C70 82 58 92 50 92 C42 92 30 82 26 62 C22 40 32 18 50 14 Z" fill="url(#campsite-cone)" stroke="${OUTLINE}" stroke-width="${large ? 3.5 : 6}" stroke-linejoin="round"/>
                ${large ? `<g fill="none" stroke="#E2B07A" stroke-width="3" stroke-linecap="round">
                    <path d="M34 36 L50 46 L66 36"/><path d="M30 52 L50 64 L70 52"/><path d="M32 68 L50 80 L68 68"/><path d="M50 22 L50 88"/>
                </g>` : ''}
            </g>`);
    },

    /** A forest at night: stars and fireflies over a ridge of dark pine silhouettes. */
    backdrop() {
        const rand = seededRandom(4207);
        let stars = '';
        for (let i = 0; i < 40; i++) {
            const x = (rand() * 1600).toFixed(0);
            const y = (rand() * 520).toFixed(0);
            stars += `<circle cx="${x}" cy="${y}" r="${(0.8 + rand() * 1.4).toFixed(1)}" fill="#FFF6DA" opacity="${(0.15 + rand() * 0.25).toFixed(2)}"/>`;
        }
        let flies = '';
        for (let i = 0; i < 14; i++) {
            const x = (rand() * 1600).toFixed(0);
            const y = (480 + rand() * 300).toFixed(0);
            flies += `<circle class="campsite-firefly" style="--pulse: ${(3 + rand() * 4).toFixed(1)}s; --delay: ${(-rand() * 6).toFixed(1)}s" cx="${x}" cy="${y}" r="${(1.6 + rand() * 1.4).toFixed(1)}"/>`;
        }
        const pines = (count, baseY, minH, maxH, color, opacity) => {
            let out = '';
            const step = 1800 / count;
            for (let i = 0; i < count; i++) {
                const x = -100 + i * step + rand() * step * 0.6;
                const h = minH + rand() * (maxH - minH);
                const w = h * 0.42;
                let tiers = '';
                for (let t = 0; t < 3; t++) {
                    const top = baseY - h + t * h * 0.26;
                    const bottom = top + h * 0.5;
                    const half = w * (0.5 + t * 0.25);
                    tiers += `M${x.toFixed(0)} ${top.toFixed(0)} L${(x + half).toFixed(0)} ${bottom.toFixed(0)} L${(x - half).toFixed(0)} ${bottom.toFixed(0)} Z `;
                }
                out += `<path d="${tiers}"/><rect x="${(x - 5).toFixed(0)}" y="${(baseY - h * 0.25).toFixed(0)}" width="10" height="${(h * 0.25 + 40).toFixed(0)}"/>`;
            }
            return `<g fill="${color}" opacity="${opacity}">${out}<rect x="-100" y="${baseY}" width="1800" height="300"/></g>`;
        };
        return backdropSvg(
            stars +
                pines(22, 820, 160, 260, '#0E2216', 0.75) +
                flies +
                pines(16, 880, 110, 190, '#07140C', 0.9),
        );
    },
};
