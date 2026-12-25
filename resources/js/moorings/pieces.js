/** SVG artwork for buoys and boats, seen from above. */

export const pieceDefs = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <defs>
        <linearGradient id="hull" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#F2B545"/>
            <stop offset="1" stop-color="#CC782E"/>
        </linearGradient>
        <linearGradient id="hull-bad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#F27A6B"/>
            <stop offset="1" stop-color="#C23B30"/>
        </linearGradient>
        <radialGradient id="buoy-ball" cx="0.4" cy="0.35" r="0.7">
            <stop offset="0" stop-color="#F57B6E"/>
            <stop offset="1" stop-color="#C8392E"/>
        </radialGradient>
        <clipPath id="buoy-clip"><circle cx="50" cy="50" r="20"/></clipPath>
    </defs>
</svg>`;

export function buoySvg() {
    return `<svg class="piece" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#1F7A8C" stroke-opacity="0.28" stroke-width="2.5"/>
        <circle cx="50" cy="50" r="31" fill="none" stroke="#1F7A8C" stroke-opacity="0.5" stroke-width="2.5"/>
        <circle cx="50" cy="50" r="20" fill="url(#buoy-ball)"/>
        <rect x="28" y="44" width="44" height="12" fill="#FFFFFF" clip-path="url(#buoy-clip)"/>
        <ellipse cx="43" cy="40" rx="6" ry="3.6" fill="#FFFFFF" opacity="0.75"/>
    </svg>`;
}

function hullFill(bad) {
    return bad ? 'url(#hull-bad)' : 'url(#hull)';
}

export function dinghySvg({ bad = false, ghost = false } = {}) {
    return `<svg class="piece${ghost ? ' ghost' : ''}" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M50 10 C66 22 74 40 74 60 C74 76 66 88 50 90 C34 88 26 76 26 60 C26 40 34 22 50 10 Z" fill="${hullFill(bad)}" stroke="${bad ? '#9E2A21' : '#8A4A16'}" stroke-width="2"/>
        <path d="M50 21 C61 31 66 44 66 60 C66 72 61 81 50 82 C39 81 34 72 34 60 C34 44 39 31 50 21 Z" fill="#FFF5DB"/>
        <rect x="34" y="55" width="32" height="7" rx="2" fill="${bad ? '#C23B30' : '#CC782E'}"/>
    </svg>`;
}

export function longboatSvg({ bad = false, vertical = false } = {}) {
    const seat = bad ? '#C23B30' : '#CC782E';
    const art = `
        <path d="M8 50 C22 30 48 22 80 22 L162 22 C182 22 193 35 193 50 C193 65 182 78 162 78 L80 78 C48 78 22 70 8 50 Z" fill="${hullFill(bad)}" stroke="${bad ? '#9E2A21' : '#8A4A16'}" stroke-width="2"/>
        <path d="M24 50 C36 36 56 31 82 31 L160 31 C174 31 184 40 184 50 C184 60 174 69 160 69 L82 69 C56 69 36 64 24 50 Z" fill="#FFF5DB"/>
        <rect x="66" y="31" width="9" height="38" rx="2" fill="${seat}"/>
        <rect x="108" y="31" width="9" height="38" rx="2" fill="${seat}"/>
        <rect x="150" y="31" width="9" height="38" rx="2" fill="${seat}"/>`;
    return vertical
        ? `<svg class="piece" viewBox="0 0 100 200" aria-hidden="true"><g transform="translate(100 0) rotate(90)">${art}</g></svg>`
        : `<svg class="piece" viewBox="0 0 200 100" aria-hidden="true">${art}</svg>`;
}

export function dotSvg({ large = false } = {}) {
    return `<svg class="piece" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${large ? 24 : 9}" fill="${large ? '#F5FAFA' : '#1F7A8C'}"/></svg>`;
}
