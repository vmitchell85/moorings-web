import { svg, doubleSvg, backdropSvg, seededRandom } from './shared.js';

const defs = `
<linearGradient id="pets-roof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2554A"/><stop offset="1" stop-color="#D32F2F"/></linearGradient>
<linearGradient id="pets-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9A95B"/><stop offset="1" stop-color="#C98238"/></linearGradient>`;

/** Coats by variant: golden, chocolate, spotted white. */
const COATS = [
    { coat: '#F4B942', ear: '#C9852B', muzzle: '#FFE4AE', line: '#6B4214', spots: false },
    { coat: '#94592F', ear: '#5E3419', muzzle: '#CF9A6B', line: '#2F1808', spots: false },
    { coat: '#FFFFFF', ear: '#2E2E2E', muzzle: '#FFFFFF', line: '#2E2E2E', spots: true },
];

const coatFor = (variant) => COATS[((variant ?? 0) % 3 + 3) % 3];

/** A paw print centered on 0,0, about 34 units across. */
const paw = (fill) => `<g fill="${fill}">
    <ellipse cx="0" cy="7" rx="10" ry="8.5"/>
    <circle cx="-11" cy="-5" r="4.6"/><circle cx="-4" cy="-12" r="4.6"/>
    <circle cx="4" cy="-12" r="4.6"/><circle cx="11" cy="-5" r="4.6"/></g>`;

/** A bone centered on 0,0, about 40 units long. */
const bone = (fill) => `<g fill="${fill}">
    <rect x="-14" y="-4" width="28" height="8"/>
    <circle cx="-14" cy="-4.5" r="5.5"/><circle cx="-14" cy="4.5" r="5.5"/>
    <circle cx="14" cy="-4.5" r="5.5"/><circle cx="14" cy="4.5" r="5.5"/></g>`;

/** The comic anger mark: four little arcs bowing toward the center. */
const anger = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#E53935" stroke-width="4" stroke-linecap="round">
    ${[0, 90, 180, 270].map((a) => `<path transform="rotate(${a})" d="M-9 -3 Q-3 -3 -3 -9"/>`).join('')}</g>`;

/**
 * A puppy face drawn around 50,52 in a 100 box. mood: 'happy', 'sleep' or 'grumpy'.
 */
function face(c, mood) {
    const grumpy = mood === 'grumpy';
    const eyes =
        mood === 'sleep'
            ? `<path d="M35 49 Q40 54 45 49 M55 49 Q60 54 65 49" fill="none" stroke="#1E1E1E" stroke-width="3.2" stroke-linecap="round"/>`
            : `<circle cx="40" cy="49" r="5" fill="#1E1E1E"/><circle cx="60" cy="49" r="5" fill="#1E1E1E"/>
               <circle cx="41.6" cy="47.2" r="1.7" fill="#FFFFFF"/><circle cx="61.6" cy="47.2" r="1.7" fill="#FFFFFF"/>`;
    const brows = grumpy
        ? `<path d="M32 38 L46 43 M68 38 L54 43" stroke="#1E1E1E" stroke-width="3.6" stroke-linecap="round"/>`
        : '';
    const mouth = grumpy
        ? `<path d="M50 63 V66 M42 72 Q50 64 58 72" fill="none" stroke="#1E1E1E" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`
        : mood === 'sleep'
          ? `<path d="M50 63 V66 M44 68 Q47 70.5 50 66 Q53 70.5 56 68" fill="none" stroke="#1E1E1E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`
          : `<path d="M45 69 Q45 80 50 80 Q55 80 55 69 Z" fill="#FF6F91" stroke="#B8325A" stroke-width="1.6" stroke-linejoin="round"/>
             <path d="M50 63 V67 M42 66 Q46 71 50 67 Q54 71 58 66" fill="none" stroke="#1E1E1E" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    const spots = c.spots
        ? `<ellipse cx="62" cy="34" rx="7" ry="5" fill="#2E2E2E"/><circle cx="35" cy="62" r="3.6" fill="#2E2E2E"/><circle cx="68" cy="64" r="2.6" fill="#2E2E2E"/>`
        : '';
    return `
        <path d="M27 34 C16 34 10 52 14 66 C16 74 25 74 28 66 Z" fill="${c.ear}" stroke="${c.line}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M73 34 C84 34 90 52 86 66 C84 74 75 74 72 66 Z" fill="${c.ear}" stroke="${c.line}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="50" cy="53" rx="27" ry="26" fill="${c.coat}" stroke="${c.line}" stroke-width="3"/>
        ${spots}
        <ellipse cx="50" cy="65" rx="14" ry="10.5" fill="${c.muzzle}"/>
        <circle cx="31" cy="60" r="4" fill="#FF8FA3" opacity="${grumpy ? 0.9 : 0.55}"/>
        <circle cx="69" cy="60" r="4" fill="#FF8FA3" opacity="${grumpy ? 0.9 : 0.55}"/>
        ${eyes}${brows}
        <ellipse cx="50" cy="60" rx="5.5" ry="4" fill="#1E1E1E"/>
        <ellipse cx="48.5" cy="58.8" rx="1.8" ry="1" fill="#FFFFFF" opacity="0.8"/>
        ${mouth}`;
}

export default {
    id: 'pets',
    defs,

    fixed() {
        return svg(`
            <rect x="21" y="42" width="58" height="46" rx="2" fill="url(#pets-wood)" stroke="#6B3E1A" stroke-width="3"/>
            <path d="M22 56 H78 M22 70 H78" stroke="#A8662A" stroke-width="2" opacity="0.7"/>
            <path d="M37 88 V68 A13 13 0 0 1 63 68 V88 Z" fill="#3B2414" stroke="#6B3E1A" stroke-width="3" stroke-linejoin="round"/>
            <path d="M50 9 L93 47 L7 47 Z" fill="url(#pets-roof)" stroke="#8E1B1B" stroke-width="3.5" stroke-linejoin="round"/>
            <path d="M50 17 L80 43" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
            <g transform="translate(50 33) scale(0.42)">${bone('#FFFFFF')}</g>`);
    },

    single({ bad = false, ghost = false, variant = 0 } = {}) {
        const c = coatFor(variant);
        return svg(
            `<g transform="translate(50 52) scale(1.08) translate(-50 -52)">${face(c, bad ? 'grumpy' : 'happy')}</g>
            ${bad ? `${anger(84, 16)}<g transform="translate(17 84) rotate(-20) scale(0.48)">${paw('#7A4E2A')}</g>` : ''}`,
            { className: ghost ? 'ghost' : '' },
        );
    },

    double({ bad = false, vertical = false, variant = 0 } = {}) {
        const c = coatFor(variant);
        // Turned back upright when vertical, so the face and the z's never lie sideways.
        const upright = vertical ? -90 : 0;
        const spots = c.spots
            ? `<ellipse cx="112" cy="52" rx="10" ry="7" fill="#2E2E2E"/><circle cx="140" cy="66" r="5" fill="#2E2E2E"/><circle cx="95" cy="70" r="3.5" fill="#2E2E2E"/>`
            : '';
        const pawShape = (x) =>
            `<ellipse cx="${x}" cy="81" rx="11" ry="7.5" fill="${c.coat}" stroke="${c.line}" stroke-width="3"/>
             <path d="M${x - 3} 76 V82 M${x + 3} 76 V82" stroke="${c.line}" stroke-width="1.8" stroke-linecap="round"/>`;
        return doubleSvg(
            `<path d="M164 60 C180 58 186 46 192 34" fill="none" stroke="${c.line}" stroke-width="11" stroke-linecap="round"/>
            <path d="M164 60 C180 58 186 46 192 34" fill="none" stroke="${c.coat}" stroke-width="5.5" stroke-linecap="round"/>
            <ellipse cx="114" cy="62" rx="56" ry="23" fill="${c.coat}" stroke="${c.line}" stroke-width="3"/>
            ${spots}
            ${pawShape(150)}${pawShape(168)}
            <g transform="rotate(${upright} 46 53) translate(46 53) scale(0.86) translate(-50 -53)">${face(c, bad ? 'grumpy' : 'sleep')}</g>
            ${pawShape(30)}${pawShape(56)}
            ${
                bad
                    ? `${anger(92, 18, 0.95)}<g transform="translate(128 64) rotate(15) scale(0.5)">${paw('#7A4E2A')}</g>`
                    : `<g transform="rotate(${upright} 92 22)" fill="#1E4F8A" font-family="ui-rounded, system-ui, sans-serif" font-weight="900">
                           <text x="78" y="32" font-size="24">z</text><text x="96" y="18" font-size="18">z</text></g>`
            }`,
            vertical,
        );
    },

    dot({ large = false } = {}) {
        return svg(
            large
                ? `<g transform="translate(50 52) scale(1.45)">${paw('#1E5FC2')}</g>`
                : `<g transform="translate(50 52) scale(0.8)">${paw('#2E6B1F')}</g>`,
        );
    },

    /** Faint paw prints and bones scattered across the sunny sky. */
    backdrop() {
        const random = seededRandom(1207);
        let marks = '';
        for (let row = 0; row < 7; row++) {
            for (let col = 0; col < 11; col++) {
                const x = col * 150 + (row % 2) * 75 + (random() - 0.5) * 50;
                const y = row * 135 + 40 + (random() - 0.5) * 40;
                const angle = Math.round((random() - 0.5) * 70);
                const scale = (0.9 + random() * 0.6).toFixed(2);
                const isBone = (row + col) % 3 === 0;
                const opacity = (0.05 + random() * 0.05).toFixed(3);
                marks += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${angle}) scale(${scale})" opacity="${opacity}">${
                    isBone ? bone('#FFFFFF') : paw('#1E4F8A')
                }</g>`;
            }
        }
        return backdropSvg(marks);
    },
};
