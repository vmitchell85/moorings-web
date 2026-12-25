import { SIZE, areSideBySide, evaluate, rowOf, colOf } from './moorings/rules.js';
import themeArt from './themes/index.js';

const app = document.getElementById('app');
const levels = JSON.parse(document.getElementById('levels-data').textContent);
const baseUrl = app.dataset.baseUrl.replace(/\/$/, '');
const basePath = new URL(baseUrl, location.href).pathname.replace(/\/$/, '');

const CHAPTER_SIZE = 25;
const STORAGE_KEY = 'moorings:v1';

/* ---------- Themes ---------- */

const THEME_KEY = 'moorings:theme';
const themeData = JSON.parse(document.getElementById('themes-data').textContent);
const themes = themeData.themes
    .map((wording) => ({ ...wording, art: themeArt.find((art) => art.id === wording.id) }))
    .filter((t) => t.art);
const themeById = (id) => themes.find((t) => t.id === id) ?? themes.find((t) => t.id === themeData.default);
let theme = themeById(safeGet(THEME_KEY));

document.body.insertAdjacentHTML(
    'afterbegin',
    `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${themes.map((t) => t.art.defs ?? '').join('')}</defs></svg>`,
);

function safeGet(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);
const article = (word) => (/^[aeiou]/i.test(word) ? `an ${word}` : `a ${word}`);

/** The art for the current theme, and every sentence built from its piece names. */
const art = () => theme.art;
const words = {
    hint: (tool, pending) =>
        ({
            single: `Tap a square to ${theme.verb} ${article(theme.single.one)}. Tap ${article(theme.piece.one)} to remove it.`,
            double: pending ? 'Now tap a square beside the marked one.' : `Tap two side-by-side squares for ${article(theme.double.one)}.`,
            dot: 'Tap squares to mark them empty.',
        })[tool],
    mistakeNote: (t = theme) => `Marks ${t.piece.many} that touch another ${t.piece.one} or have no ${t.fixed.one} beside them.`,
};

function applyTheme(id) {
    theme = themeById(id);
    document.documentElement.dataset.theme = theme.id;
    try {
        localStorage.setItem(THEME_KEY, theme.id);
    } catch {
        /* The theme still applies for this visit. */
    }
    renderBackdrop();
}

function renderBackdrop() {
    document.getElementById('backdrop').innerHTML = art().backdrop();
    const color = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
}

document.documentElement.dataset.theme = theme.id;
renderBackdrop();

/* ---------- Saved progress ---------- */

/** A level's fingerprint, so saved progress is dropped if the level file changes that level. */
function signature(level) {
    return `${level.buoys.map(([r, c]) => r * SIZE + c).join(',')}|${level.rowCounts.join('')}|${level.colCounts.join('')}`;
}

/*
 * Solved levels are kept in localStorage and in a year-long cookie, so progress survives
 * if either one is cleared. The cookie holds 5 characters per solved level: the level
 * number in 2 base-36 digits, then 3 base64url characters of a hash of its board.
 */
const COOKIE_NAME = 'moorings_solved';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const BASE64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

/** 18-bit FNV-1a hash of a board signature, as 3 base64url characters. */
function boardHash(sig) {
    let hash = 0x811c9dc5;
    for (let i = 0; i < sig.length; i++) {
        hash = Math.imul(hash ^ sig.charCodeAt(i), 0x01000193) >>> 0;
    }
    return BASE64URL[(hash >>> 12) & 63] + BASE64URL[(hash >>> 6) & 63] + BASE64URL[hash & 63];
}

function readSolvedCookie() {
    const solved = {};
    const value = document.cookie.split('; ').find((part) => part.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1) ?? '';
    for (let i = 0; i + 5 <= value.length; i += 5) {
        const number = parseInt(value.slice(i, i + 2), 36);
        const level = levels[number - 1];
        if (level && boardHash(signature(level)) === value.slice(i + 2, i + 5)) {
            solved[number] = signature(level);
        }
    }
    return solved;
}

function writeSolvedCookie(solved) {
    const value = levels
        .filter((level) => solved[level.number] === signature(level))
        .map((level) => level.number.toString(36).padStart(2, '0') + boardHash(signature(level)))
        .join('');
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${COOKIE_NAME}=${value}; Path=${basePath || '/'}; Max-Age=${value ? COOKIE_MAX_AGE : 0}; SameSite=Lax${secure}`;
}

function loadStore() {
    let store = { solved: {}, boards: {}, highlight: true };
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (saved && typeof saved === 'object') {
            store = { solved: saved.solved ?? {}, boards: saved.boards ?? {}, highlight: saved.highlight ?? true };
        }
    } catch {
        /* Corrupt storage starts fresh. */
    }
    Object.assign(store.solved, readSolvedCookie());
    return store;
}

let store = loadStore();

function saveStore() {
    writeSolvedCookie(store.solved);
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
        /* Private mode or full storage: keep playing without saving. */
    }
}

saveStore();

const levelAt = (number) => levels[number - 1];
const isSolved = (number) => store.solved[number] === signature(levelAt(number));
const isUnlocked = (number) => number === 1 || isSolved(number - 1);
const solvedCount = () => levels.filter((level) => isSolved(level.number)).length;
const chapterOf = (number) => Math.ceil(number / CHAPTER_SIZE);
const chapterCount = () => Math.ceil(levels.length / CHAPTER_SIZE);
const harborName = (chapter) => {
    const names = theme.chapters;
    return names[(chapter - 1) % names.length] + (chapter > names.length ? ` ${Math.ceil(chapter / names.length)}` : '');
};

/** The first level that is open but not solved, or null when every level is solved. */
function continueLevel() {
    const level = levels.find((l) => !isSolved(l.number) && isUnlocked(l.number));
    return level ? level.number : null;
}

/* ---------- Routing ---------- */

let game = null;
let lastLevelNumber = null;

const levelPath = (number) => `${basePath}/levels/${number}`;
const selectPath = () => `${basePath}/`;

function route() {
    const match = location.pathname.slice(basePath.length).match(/^\/levels\/(\d+)\/?$/);
    const number = match ? Number(match[1]) : null;
    if (number && levelAt(number) && isUnlocked(number)) {
        openLevel(number);
    } else {
        if (number) history.replaceState(null, '', selectPath());
        showSelect(number);
    }
}

function navigate(path) {
    history.pushState(null, '', path);
    route();
}

window.addEventListener('popstate', route);

/* ---------- Level select ---------- */

function showSelect(focusNumber = null) {
    game = null;
    document.title = theme.title;
    const solved = solvedCount();
    const next = continueLevel();
    const chapters = chapterCount();

    const strip =
        chapters > 1
            ? `<nav class="chapter-strip" aria-label="Harbors">${Array.from({ length: chapters }, (_, i) => {
                  const chapter = i + 1;
                  const { done, total } = chapterProgress(chapter);
                  const open = isUnlocked((chapter - 1) * CHAPTER_SIZE + 1);
                  return `<button class="chip${done === total ? ' complete' : ''}${open ? '' : ' locked'}" data-action="chapter" data-chapter="${chapter}">
                      <span class="chip-number">${chapter}</span><span class="chip-name">${harborName(chapter)}</span><span class="chip-count">${done}/${total}</span>
                  </button>`;
              }).join('')}</nav>`
            : '';

    app.innerHTML = `
        <div class="select">
            <header class="select-header">
                <div class="toolbar">
                    <button class="icon-btn" data-action="help" aria-label="How to play">?</button>
                    <button class="icon-btn" data-action="settings" aria-label="Settings">${gearIcon()}</button>
                </div>
                <div class="hero-pieces">
                    <span class="hero-buoy">${art().fixed()}</span>
                    <span class="hero-dinghy">${art().single({ variant: 0 })}</span>
                    <span class="hero-longboat">${art().double({ variant: 1 })}</span>
                </div>
                <h1 class="title">${theme.title}</h1>
                <p class="tagline">${theme.tagline}</p>
            </header>

            <section class="card progress-card">
                <div class="progress-row">
                    <span class="progress-label">Progress</span>
                    <span class="progress-value">${solved} of ${levels.length} solved</span>
                </div>
                <div class="bar"><div class="bar-fill" style="width: ${(solved / levels.length) * 100}%"></div></div>
                ${next ? `<a class="btn btn-amber continue" href="${levelPath(next)}" data-link>${solved === 0 ? 'Start' : 'Continue'} · Level ${next}</a>` : `<p class="harbor-done">${theme.last[0]} Every level is solved.</p>`}
            </section>

            ${strip}

            ${Array.from({ length: chapters }, (_, i) => chapterSection(i + 1)).join('')}
        </div>`;

    const target = focusNumber ?? lastLevelNumber;
    const tile = target && app.querySelector(`[data-tile="${target}"]`);
    const harbor = target && levelAt(target) && app.querySelector(`#harbor-${chapterOf(target)}`);
    if (tile) {
        tile.scrollIntoView({ block: 'center' });
        if (focusNumber && !isUnlocked(focusNumber)) tile.classList.add('flash');
    } else if (harbor) {
        harbor.scrollIntoView({ block: 'start' });
    } else {
        window.scrollTo(0, 0);
    }
    highlightChapter();
}

function chapterProgress(chapter) {
    const first = (chapter - 1) * CHAPTER_SIZE + 1;
    const last = Math.min(chapter * CHAPTER_SIZE, levels.length);
    let done = 0;
    for (let n = first; n <= last; n++) if (isSolved(n)) done++;
    return { first, last, done, total: last - first + 1 };
}

function chapterSection(chapter) {
    const { first, last, done, total } = chapterProgress(chapter);
    const open = isUnlocked(first);
    const tiles = [];
    for (let n = first; n <= last; n++) tiles.push(levelTile(levelAt(n)));

    return `<section class="chapter" id="harbor-${chapter}" data-chapter="${chapter}">
        <header class="chapter-header">
            <h2>${chapterCount() > 1 ? `<span class="chapter-number">${chapter}</span>` : ''}${harborName(chapter)}</h2>
            <span class="chapter-meta">Levels ${first}–${last} · ${done}/${total}</span>
        </header>
        ${open ? `<div class="tiles">${tiles.join('')}</div>` : `<div class="chapter-locked" data-tile-range="${first}-${last}">${lockIcon()}<span>Solve level ${first - 1} to open ${harborName(chapter)}.</span></div>`}
    </section>`;
}

function levelTile(level) {
    const n = level.number;
    if (isSolved(n)) {
        return `<a class="tile solved" href="${levelPath(n)}" data-link data-tile="${n}" aria-label="Level ${n}, solved">
            <span class="tile-number">${n}</span><span class="tile-sub">${checkIcon()}</span></a>`;
    }
    if (isUnlocked(n)) {
        return `<a class="tile open" href="${levelPath(n)}" data-link data-tile="${n}" aria-label="Level ${n}, ${level.buoys.length} ${theme.fixed.many}">
            <span class="tile-number">${n}</span><span class="tile-sub">${level.buoys.length} ${theme.fixed.many}</span></a>`;
    }
    return `<div class="tile locked" data-tile="${n}" aria-label="Level ${n}, locked">
        <span class="tile-number">${n}</span><span class="tile-sub">${lockIcon()}</span></div>`;
}

let pinnedChapter = null;
let pinnedUntil = 0;

/** Highlights the harbor chip for the chapter filling the upper part of the screen, or the one just picked. */
function highlightChapter() {
    const strip = app.querySelector('.chapter-strip');
    if (!strip) return;
    let chapter = '1';
    if (pinnedChapter && Date.now() < pinnedUntil) {
        chapter = pinnedChapter;
    } else {
        const line = Math.max(strip.getBoundingClientRect().bottom + 24, innerHeight * 0.4);
        app.querySelectorAll('.chapter').forEach((section) => {
            if (section.getBoundingClientRect().top <= line) chapter = section.dataset.chapter;
        });
    }
    strip.querySelectorAll('.chip').forEach((chip) => {
        const active = chip.dataset.chapter === chapter;
        if (active && !chip.classList.contains('active')) {
            strip.scrollTo({ left: chip.offsetLeft - 16, behavior: 'smooth' });
        }
        chip.classList.toggle('active', active);
    });
}

let highlightQueued = false;
window.addEventListener(
    'scroll',
    () => {
        if (game || highlightQueued) return;
        highlightQueued = true;
        requestAnimationFrame(() => {
            highlightQueued = false;
            highlightChapter();
        });
    },
    { passive: true },
);

/* ---------- Game ---------- */

function openLevel(number) {
    const level = levelAt(number);
    const saved = store.boards[number];
    const fresh = saved && saved.sig === signature(level);
    game = {
        level,
        boats: fresh ? saved.boats : [],
        dots: new Set(fresh ? saved.dots : []),
        tool: 'dinghy',
        pending: null,
        undo: [],
        justSolved: false,
        placed: null,
    };
    lastLevelNumber = number;
    document.title = `Level ${number} · ${theme.title}`;
    renderGame();
    window.scrollTo(0, 0);
}

function snapshot() {
    return { boats: game.boats.map((b) => ({ kind: b.kind, cells: [...b.cells] })), dots: [...game.dots] };
}

function commit(change) {
    game.undo.push(snapshot());
    change();
    afterChange();
}

function afterChange() {
    const { level } = game;
    store.boards[level.number] = { sig: signature(level), boats: game.boats, dots: [...game.dots] };
    const result = evaluate(level, game.boats);
    if (result.solved && !isSolved(level.number)) {
        store.solved[level.number] = signature(level);
        game.justSolved = true;
    }
    saveStore();
    renderGame();
}

const boatAt = (cell) => game.boats.findIndex((boat) => boat.cells.includes(cell));
const isBuoy = (cell) => game.level.buoys.some(([r, c]) => r * SIZE + c === cell);

function tapCell(cell) {
    if (evaluate(game.level, game.boats).solved || isBuoy(cell)) return;

    const boatIndex = boatAt(cell);
    if (boatIndex !== -1) {
        game.pending = null;
        commit(() => game.boats.splice(boatIndex, 1));
        return;
    }

    if (game.tool === 'dot') {
        commit(() => (game.dots.has(cell) ? game.dots.delete(cell) : game.dots.add(cell)));
    } else if (game.tool === 'dinghy') {
        commit(() => {
            game.dots.delete(cell);
            game.boats.push({ kind: 'dinghy', cells: [cell] });
            game.placed = cell;
        });
    } else if (game.pending === null || game.pending === cell) {
        game.pending = game.pending === cell ? null : cell;
        renderGame();
    } else if (areSideBySide(game.pending, cell)) {
        const start = game.pending;
        game.pending = null;
        commit(() => {
            game.dots.delete(start);
            game.dots.delete(cell);
            game.boats.push({ kind: 'longboat', cells: [Math.min(start, cell), Math.max(start, cell)] });
            game.placed = cell;
        });
    } else {
        game.pending = cell;
        renderGame();
    }
}

function setTool(tool) {
    if (tool === 'longboat' && game.level.longboats === 0) return;
    game.tool = tool;
    game.pending = null;
    renderGame();
}

function undo() {
    if (!game.undo.length || evaluate(game.level, game.boats).solved) return;
    const previous = game.undo.pop();
    game.boats = previous.boats;
    game.dots = new Set(previous.dots);
    game.pending = null;
    afterChange();
}

function reset() {
    if (!game.boats.length && !game.dots.size) return;
    game.pending = null;
    commit(() => {
        game.boats = [];
        game.dots = new Set();
    });
}

const countClass = (value, target) => (value === target ? 'met' : value > target ? 'over' : 'under');

function renderGame() {
    const { level } = game;
    const result = evaluate(level, game.boats);
    const highlight = store.highlight;
    const chapter = chapterOf(level.number);
    const isLast = level.number === levels.length;
    const focused = document.activeElement?.closest('[data-cell], [data-action]');
    const focusKey = focused?.dataset.cell !== undefined ? `[data-cell="${focused.dataset.cell}"]` : focused?.dataset.action ? `[data-action="${focused.dataset.action}"][data-tool="${focused.dataset.tool ?? ''}"]` : null;

    const cells = [];
    for (let cell = 0; cell < SIZE * SIZE; cell++) {
        const row = rowOf(cell);
        const col = colOf(cell);
        const boatIndex = boatAt(cell);
        const classes = ['cell'];
        let content = '';
        let label = `Row ${row + 1}, column ${col + 1}`;
        if (isBuoy(cell)) {
            classes.push('buoy');
            content = art().fixed();
            label += `, ${theme.fixed.one}`;
        } else if (boatIndex !== -1) {
            classes.push('boat-cell');
            if (highlight && result.badBoats.has(boatIndex)) classes.push('bad');
            label += `, ${game.boats[boatIndex].kind === 'dinghy' ? theme.single.one : theme.double.one}`;
        } else if (game.pending === cell) {
            classes.push('pending');
            content = art().single({ ghost: true, variant: cell % 3 });
            label += `, ${theme.double.one} start`;
        } else if (game.dots.has(cell)) {
            classes.push('dot');
            content = art().dot();
            label += ', marked empty';
        }
        if (game.pending !== null && game.pending !== cell && boatIndex === -1 && !isBuoy(cell) && areSideBySide(game.pending, cell)) {
            classes.push('pending-target');
        }
        cells.push(`<button class="${classes.join(' ')}" style="grid-area: ${row + 1} / ${col + 1}" data-cell="${cell}" data-tint="${(row + col) % 3}" aria-label="${label}"${result.solved ? ' tabindex="-1"' : ''}>${content}</button>`);
    }

    const boats = game.boats.map((boat, i) => {
        const bad = highlight && result.badBoats.has(i);
        const variant = boat.cells[0] % 3;
        const motion = result.solved ? ' bob' : boat.cells.includes(game.placed) ? ' placed' : '';
        const [first, second] = boat.cells;
        const row = rowOf(first);
        const col = colOf(first);
        if (boat.kind === 'dinghy') {
            return `<div class="boat${motion}" style="grid-area: ${row + 1} / ${col + 1}; --i: ${i}">${art().single({ bad, variant })}</div>`;
        }
        const vertical = second - first === SIZE;
        const area = vertical ? `${row + 1} / ${col + 1} / span 2 / span 1` : `${row + 1} / ${col + 1} / span 1 / span 2`;
        return `<div class="boat${motion}" style="grid-area: ${area}; --i: ${i}">${art().double({ bad, vertical, variant })}</div>`;
    });

    const dockButton = (tool, label, icon, counter) => `
        <button class="dock-btn${game.tool === tool ? ' selected' : ''}" data-action="tool" data-tool="${tool}" aria-pressed="${game.tool === tool}"${result.solved ? ' disabled' : ''}>
            <span class="dock-icon">${icon}</span>
            <span class="dock-label">${label}</span>
            ${counter ?? ''}
        </button>`;
    const counter = (value, total) => `<span class="dock-count ${countClass(value, total)}">${value}/${total}</span>`;

    const footer = result.solved
        ? `<section class="win-card${game.justSolved ? ' celebrate' : ''}" role="status">
              <div class="win-boats"><span>${art().single({ variant: 0 })}</span><span>${art().double({ variant: 1 })}</span><span>${art().single({ variant: 2 })}</span></div>
              <h2>${(isLast ? theme.last : theme.win)[0]}</h2>
              <p>${(isLast ? theme.last : theme.win)[1]}</p>
              <div class="actions">
                  <a class="btn btn-teal" href="${selectPath()}" data-link>Levels</a>
                  ${isLast ? '' : `<a class="btn btn-coral" href="${levelPath(level.number + 1)}" data-link data-action="next-level">Next Level</a>`}
              </div>
          </section>`
        : `<p class="hint">${words.hint({ dinghy: 'single', longboat: 'double', dot: 'dot' }[game.tool], game.pending !== null)}</p>
          <div class="actions">
              <button class="btn btn-teal" data-action="undo"${game.undo.length ? '' : ' disabled'}>${undoIcon()} Undo</button>
              <button class="btn btn-coral" data-action="reset"${game.boats.length || game.dots.size ? '' : ' disabled'}>${resetIcon()} Reset</button>
          </div>`;

    app.innerHTML = `
        <div class="game">
            <header class="game-bar">
                <a class="icon-btn back" href="${selectPath()}" data-link aria-label="Levels">${chevron('left')}<span>Levels</span></a>
                <div class="game-title">
                    <h1>Level ${level.number}</h1>
                    <p>${harborName(chapter)} · ${level.buoys.length} ${theme.fixed.many}</p>
                </div>
                <div class="game-nav">
                    <button class="icon-btn" data-action="prev" aria-label="Previous level"${level.number > 1 ? '' : ' disabled'}>${chevron('left')}</button>
                    <button class="icon-btn" data-action="next" aria-label="Next level"${!isLast && isUnlocked(level.number + 1) ? '' : ' disabled'}>${chevron('right')}</button>
                    <button class="icon-btn" data-action="settings" aria-label="Settings">${gearIcon()}</button>
                </div>
            </header>

            <div class="dock" role="toolbar" aria-label="Tools">
                ${dockButton('dinghy', capitalize(theme.single.many), art().single({ variant: 0 }), counter(result.dinghies, level.dinghies))}
                ${level.longboats ? dockButton('longboat', capitalize(theme.double.many), art().double({ variant: 1 }), counter(result.longboats, level.longboats)) : ''}
                ${dockButton('dot', 'Dot', art().dot({ large: true }))}
            </div>

            <div class="board-area${result.solved ? ' solved' : ''}">
                <div class="col-counts">${level.colCounts.map((target, c) => `<span class="count ${countClass(result.colCounts[c], target)}" aria-label="Column ${c + 1}: ${target}">${target}</span>`).join('')}</div>
                <div class="row-counts">${level.rowCounts.map((target, r) => `<span class="count ${countClass(result.rowCounts[r], target)}" aria-label="Row ${r + 1}: ${target}">${target}</span>`).join('')}</div>
                <div class="board">${cells.join('')}${boats.join('')}</div>
            </div>

            <div class="game-footer">${footer}</div>
        </div>`;

    game.justSolved = false;
    game.placed = null;
    if (focusKey) app.querySelector(focusKey)?.focus();
}

/* ---------- Dialogs ---------- */

function openDialog(html, onReady) {
    const dialog = document.createElement('dialog');
    dialog.className = 'sheet';
    dialog.innerHTML = `<button class="icon-btn sheet-close" data-close aria-label="Close">${closeIcon()}</button>${html}`;
    document.body.appendChild(dialog);
    dialog.addEventListener('close', () => dialog.remove());
    dialog.addEventListener('click', (event) => {
        if (event.target === dialog || event.target.closest('[data-close]')) dialog.close();
    });
    onReady?.(dialog);
    dialog.showModal();
}

function showHelp() {
    const rule = (icon, title, text) => `<li><span class="rule-icon">${icon}</span><div><strong>${title}</strong><p>${text}</p></div></li>`;
    openDialog(`
        <h2>How to play</h2>
        <ul class="rules">
            ${rule(art().fixed(), `One ${theme.piece.one} per ${theme.fixed.one}`, `Every ${theme.fixed.one} gets its own ${theme.piece.one}, directly above, below, left or right of it.`)}
            ${rule(art().single({ variant: 0 }), capitalize(theme.single.many), `${capitalize(article(theme.single.one))} covers one square. Pick it in the dock, then tap a square.`)}
            ${rule(art().double({ variant: 1 }), capitalize(theme.double.many), `${capitalize(article(theme.double.one))} covers two side-by-side squares, across or down. One of them must touch its ${theme.fixed.one}.`)}
            ${rule(`<span class="no-touch">${art().single({ bad: true, variant: 0 })}${art().single({ bad: true, variant: 2 })}</span>`, 'No touching', `${capitalize(theme.piece.many)} never touch, not even at the corners.`)}
            ${rule('<span class="count met">3</span>', 'Counts', 'The numbers show how many squares are covered in each row and column. They must all match.')}
            ${rule(art().dot(), 'Dots and removing', `Mark squares you know are empty with a dot. Tap any ${theme.piece.one} to remove it. Right-click also drops a dot; Ctrl+Z undoes.`)}
        </ul>`);
}

/** A small sample board drawn in one theme's colors and art, for the theme picker. */
function themePreview(t) {
    const fixed = [1, 3, 10];
    const cells = Array.from({ length: 12 }, (_, i) => {
        const row = Math.floor(i / 4);
        const col = i % 4;
        const content = fixed.includes(i) ? t.art.fixed() : i === 11 ? t.art.dot() : '';
        return `<span class="cell${fixed.includes(i) ? ' buoy' : i === 11 ? ' dot' : ''}" data-tint="${(row + col) % 3}" style="grid-area: ${row + 1} / ${col + 1}">${content}</span>`;
    }).join('');
    const boats = `
        <span class="boat" style="grid-area: 1 / 1">${t.art.single({ variant: 0 })}</span>
        <span class="boat" style="grid-area: 2 / 4">${t.art.single({ variant: 2 })}</span>
        <span class="boat" style="grid-area: 3 / 1 / span 1 / span 2">${t.art.double({ variant: 1 })}</span>`;
    return `<span class="theme-preview"><span class="mini-board">${cells}${boats}</span></span>`;
}

function showSettings() {
    openDialog(
        `<h2>Settings</h2>
        <section class="setting-group" aria-labelledby="theme-heading">
            <h3 id="theme-heading">Theme</h3>
            <div class="theme-grid" role="radiogroup" aria-labelledby="theme-heading">
                ${themes
                    .map(
                        (t) => `<button class="theme-card" data-theme="${t.id}" data-theme-choice="${t.id}" role="radio" aria-checked="${t.id === theme.id}" aria-label="${t.name}: ${t.tagline}">
                            ${themePreview(t)}
                            <span class="theme-name">${t.name}</span>
                        </button>`,
                    )
                    .join('')}
            </div>
        </section>
        <label class="setting">
            <div><strong>Highlight mistakes</strong><p data-mistake-note>${words.mistakeNote()}</p></div>
            <input type="checkbox" class="switch" data-setting="highlight"${store.highlight ? ' checked' : ''}>
        </label>
        <div class="setting danger">
            <div class="reset-ask"><strong>Reset all progress</strong><p>Erase solved levels and boards?</p></div>
            <button class="btn btn-coral" data-reset-progress>Reset progress</button>
        </div>`,
        (dialog) => {
            dialog.querySelectorAll('[data-theme-choice]').forEach((card) => {
                card.addEventListener('click', () => {
                    applyTheme(card.dataset.themeChoice);
                    dialog.querySelectorAll('[data-theme-choice]').forEach((other) => other.setAttribute('aria-checked', String(other === card)));
                    dialog.querySelector('[data-mistake-note]').textContent = words.mistakeNote();
                    if (game) {
                        renderGame();
                        document.title = `Level ${game.level.number} · ${theme.title}`;
                    } else {
                        const scroll = window.scrollY;
                        showSelect();
                        window.scrollTo(0, scroll);
                    }
                });
            });
            dialog.querySelector('[data-setting="highlight"]').addEventListener('change', (event) => {
                store.highlight = event.target.checked;
                saveStore();
                if (game) renderGame();
            });
            const resetButton = dialog.querySelector('[data-reset-progress]');
            resetButton.addEventListener('click', () => {
                if (!resetButton.classList.contains('confirm')) {
                    resetButton.classList.add('confirm');
                    resetButton.textContent = 'Tap again to erase';
                    return;
                }
                store = { solved: {}, boards: {}, highlight: store.highlight };
                saveStore();
                lastLevelNumber = null;
                dialog.close();
                navigate(selectPath());
            });
        },
    );
}

/* ---------- Events ---------- */

app.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-link]');
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && event.button === 0) {
        event.preventDefault();
        navigate(new URL(link.href).pathname);
        return;
    }

    const cell = event.target.closest('[data-cell]');
    if (cell && game) {
        tapCell(Number(cell.dataset.cell));
        return;
    }

    const action = event.target.closest('[data-action]');
    if (!action) return;
    switch (action.dataset.action) {
        case 'tool': return setTool(action.dataset.tool);
        case 'undo': return undo();
        case 'reset': return reset();
        case 'prev': return navigate(levelPath(game.level.number - 1));
        case 'next': return navigate(levelPath(game.level.number + 1));
        case 'help': return showHelp();
        case 'settings': return showSettings();
        case 'chapter': {
            pinnedChapter = action.dataset.chapter;
            pinnedUntil = Date.now() + 1200;
            highlightChapter();
            app.querySelector(`#harbor-${action.dataset.chapter}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
        }
    }
});

app.addEventListener('contextmenu', (event) => {
    const cell = event.target.closest('[data-cell]');
    if (!cell || !game) return;
    event.preventDefault();
    const index = Number(cell.dataset.cell);
    if (evaluate(game.level, game.boats).solved || isBuoy(index) || boatAt(index) !== -1) return;
    commit(() => (game.dots.has(index) ? game.dots.delete(index) : game.dots.add(index)));
});

document.addEventListener('keydown', (event) => {
    if (!game || document.querySelector('dialog[open]')) return;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        undo();
    } else if (event.key === 'Escape' && game.pending !== null) {
        game.pending = null;
        renderGame();
    } else if (!event.metaKey && !event.ctrlKey && !event.altKey && ['1', '2', '3'].includes(event.key)) {
        setTool(['dinghy', 'longboat', 'dot'][Number(event.key) - 1]);
    }
});

/* ---------- Icons ---------- */

function chevron(direction) {
    return `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="${direction === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function gearIcon() {
    return `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`;
}
function lockIcon() {
    return `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>`;
}
function checkIcon() {
    return `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function undoIcon() {
    return `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function resetIcon() {
    return `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function closeIcon() {
    return `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
}

route();
