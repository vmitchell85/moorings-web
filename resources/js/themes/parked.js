import { svg, doubleSvg, backdropSvg } from './shared.js';

/* Body colors by variant: cherry red, teal, mustard. */
const BODY = ['#D7263D', '#1B998B', '#E8B23A'];
const ROOF = ['#EE5A6C', '#3EC1B1', '#F6CF6E'];
const EDGE = '#14161A';
const GLASS = '#1E2A33';

const defs = `
<linearGradient id="parked-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A4D5A"/><stop offset="1" stop-color="#16212A"/></linearGradient>
<linearGradient id="parked-box" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F7F2"/><stop offset="1" stop-color="#D5D7D2"/></linearGradient>
<linearGradient id="parked-charger" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#CFD8DA"/></linearGradient>`;

const pick = (list, variant) => list[((variant ?? 0) % 3 + 3) % 3];

/** A yellow parking ticket tucked under a wiper: centered on (cx, cy), tilted. */
const ticket = (cx, cy, angle = -14) => `
    <g transform="translate(${cx} ${cy}) rotate(${angle})">
        <rect x="-15" y="-10" width="30" height="20" rx="2" fill="#FFE14D" stroke="${EDGE}" stroke-width="2.5"/>
        <rect x="-15" y="-10" width="30" height="6" rx="1.5" fill="#F29E1F" stroke="${EDGE}" stroke-width="2"/>
        <line x1="-10" y1="1" x2="10" y2="1" stroke="${EDGE}" stroke-width="2" stroke-linecap="round"/>
        <line x1="-10" y1="6" x2="4" y2="6" stroke="${EDGE}" stroke-width="2" stroke-linecap="round"/>
    </g>`;

export default {
    id: 'parked',
    defs,

    /** An EV charger from above: light box, dark screen, green bolt, coiled cable. */
    fixed() {
        return svg(`
            <path d="M50 70 C50 78 40 76 40 82 C40 88 60 86 60 80 C60 74 40 74 40 82 C40 90 62 90 62 84"
                fill="none" stroke="#0C0E10" stroke-width="7" stroke-linecap="round"/>
            <path d="M50 70 C50 78 40 76 40 82 C40 88 60 86 60 80 C60 74 40 74 40 82 C40 90 62 90 62 84"
                fill="none" stroke="#3BE07A" stroke-width="3.5" stroke-linecap="round"/>
            <rect x="57" y="81" width="12" height="8" rx="2" fill="#E9EEF0" stroke="#0C0E10" stroke-width="2"/>
            <rect x="27" y="12" width="46" height="60" rx="9" fill="url(#parked-charger)" stroke="#0C0E10" stroke-width="3"/>
            <rect x="34" y="19" width="32" height="38" rx="4" fill="#15232A"/>
            <path d="M53 23 L40 41 L49 41 L45 53 L60 34 L51 34 Z" fill="#3BE07A" stroke="#1C9B4F" stroke-width="1" stroke-linejoin="round"/>
            <circle cx="50" cy="64" r="3" fill="#3BE07A"/>`);
    },

    /** A compact car from above, front at top. */
    single({ bad = false, ghost = false, variant = 0 } = {}) {
        const body = pick(BODY, variant);
        const roof = pick(ROOF, variant);
        return svg(
            `<rect x="24" y="22" width="7" height="14" rx="2" fill="${EDGE}"/>
            <rect x="69" y="22" width="7" height="14" rx="2" fill="${EDGE}"/>
            <rect x="24" y="64" width="7" height="14" rx="2" fill="${EDGE}"/>
            <rect x="69" y="64" width="7" height="14" rx="2" fill="${EDGE}"/>
            <rect x="28" y="9" width="44" height="82" rx="15" fill="${body}" stroke="${EDGE}" stroke-width="3"/>
            <ellipse cx="36" cy="14.5" rx="4.5" ry="2.6" fill="#FFF6C8" stroke="${EDGE}" stroke-width="1"/>
            <ellipse cx="64" cy="14.5" rx="4.5" ry="2.6" fill="#FFF6C8" stroke="${EDGE}" stroke-width="1"/>
            <rect x="34" y="86" width="8" height="2.6" rx="1" fill="#7A0D1A"/>
            <rect x="58" y="86" width="8" height="2.6" rx="1" fill="#7A0D1A"/>
            <path d="M34 39 L37 26 Q50 22 63 26 L66 39 Q50 36 34 39 Z" fill="url(#parked-glass)"/>
            <rect x="35" y="40" width="30" height="27" rx="5" fill="${roof}"/>
            <path d="M35 69 Q50 71 65 69 L63 79 Q50 82 37 79 Z" fill="${GLASS}"/>
            ${bad ? ticket(50, 32) : ''}`,
            { className: ghost ? 'ghost' : '' },
        );
    },

    /** A box truck from above, drawn across with its cab at the left (top when vertical). */
    double({ bad = false, vertical = false, variant = 0 } = {}) {
        const cab = pick(BODY, variant);
        return doubleSvg(
            `<rect x="20" y="17" width="16" height="8" rx="2" fill="${EDGE}"/>
            <rect x="20" y="75" width="16" height="8" rx="2" fill="${EDGE}"/>
            <rect x="140" y="17" width="16" height="8" rx="2" fill="${EDGE}"/>
            <rect x="140" y="75" width="16" height="8" rx="2" fill="${EDGE}"/>
            <rect x="162" y="17" width="16" height="8" rx="2" fill="${EDGE}"/>
            <rect x="162" y="75" width="16" height="8" rx="2" fill="${EDGE}"/>
            <rect x="9" y="22" width="50" height="56" rx="12" fill="${cab}" stroke="${EDGE}" stroke-width="3"/>
            <ellipse cx="13.5" cy="30" rx="2.4" ry="4.5" fill="#FFF6C8" stroke="${EDGE}" stroke-width="1"/>
            <ellipse cx="13.5" cy="70" rx="2.4" ry="4.5" fill="#FFF6C8" stroke="${EDGE}" stroke-width="1"/>
            <path d="M33 29 L20 32 Q16 50 20 68 L33 71 Q30 50 33 29 Z" fill="url(#parked-glass)"/>
            <rect x="36" y="31" width="18" height="38" rx="4" fill="${pick(ROOF, variant)}"/>
            <rect x="56" y="14" width="136" height="72" rx="6" fill="url(#parked-box)" stroke="${EDGE}" stroke-width="3"/>
            <rect x="57.5" y="42" width="133" height="16" fill="${cab}"/>
            <line x1="57.5" y1="42" x2="190.5" y2="42" stroke="${EDGE}" stroke-width="1.5"/>
            <line x1="57.5" y1="58" x2="190.5" y2="58" stroke="${EDGE}" stroke-width="1.5"/>
            <line x1="102" y1="18" x2="102" y2="40" stroke="#B9BCB6" stroke-width="2"/>
            <line x1="146" y1="18" x2="146" y2="40" stroke="#B9BCB6" stroke-width="2"/>
            <line x1="102" y1="60" x2="102" y2="82" stroke="#B9BCB6" stroke-width="2"/>
            <line x1="146" y1="60" x2="146" y2="82" stroke="#B9BCB6" stroke-width="2"/>
            ${bad ? ticket(26, 50, 76) : ''}`,
            vertical,
        );
    },

    /** A small orange traffic cone from above. */
    dot({ large = false } = {}) {
        const s = large ? 2.2 : 1.25;
        return svg(`
            <g transform="translate(50 50) scale(${s})">
                <rect x="-13" y="-13" width="26" height="26" rx="4" fill="#C4470E" stroke="#14161A" stroke-width="2"/>
                <circle r="9.5" fill="#FF7A1A" stroke="#14161A" stroke-width="1.5"/>
                <circle r="6" fill="none" stroke="#FFFFFF" stroke-width="2.4"/>
                <circle r="2.6" fill="#FFB067"/>
            </g>`);
    },

    /** Faint rows of painted parking stalls on a dark lot. */
    backdrop() {
        let marks = '';
        for (let row = 0; row < 5; row++) {
            const y = 40 + row * 190;
            const offset = row % 2 ? 60 : 0;
            marks += `<line x1="-20" y1="${y + 80}" x2="1620" y2="${y + 80}"/>`;
            for (let x = -60 + offset; x <= 1660; x += 120) {
                marks += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 80}"/>`;
                marks += `<line x1="${x}" y1="${y + 80}" x2="${x}" y2="${y + 160}"/>`;
            }
        }
        return backdropSvg(`<g class="parked-stalls">${marks}</g>`);
    },
};
