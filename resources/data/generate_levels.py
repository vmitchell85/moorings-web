#!/usr/bin/env python3
"""Generates Moorings levels that have exactly one solution.

Rules (the app's Puzzle.swift implements the same rules), from the GiiKER board:
- 6x6 board with fixed buoys. The player places boats on empty cells.
- A dinghy covers one cell. A longboat covers two orthogonally adjacent
  cells, horizontal or vertical.
- Boats pair one-to-one with buoys: each boat has at least one cell
  orthogonally adjacent to its own buoy, so boats placed == buoys.
- No two boats touch, diagonals included (a longboat's own cells are fine).
- The player's inventory is 7 dinghies and 2 longboats; each level says which
  boats its solution uses.
- Row/column counts tally covered cells, so a longboat counts once per cell.

Uniqueness is checked with the row/column counts as clues, as on the physical
board: with 2-cell longboats, almost no board is unique without them.

Every level comes from one large random pool, rated by how a player solves it
(see rate() and beginner_solves()), and the levels are ordered so difficulty
never drops: level 1 is the easiest board in the pool.

Writes the levels as JSON to stdout. Both the iOS app and the web version load
this file. In each level's "solution", "O" is a buoy, "1" a dinghy, and a pair
of matching letters ("A", "B") a longboat.

Usage: generate_levels.py [count] [seed] > levels.json
"""
import json
import random
import sys

N = 6
ORTHO = [(-1, 0), (1, 0), (0, -1), (0, 1)]


def neighbors4(cell):
    r, c = cell
    for dr, dc in ORTHO:
        rr, cc = r + dr, c + dc
        if 0 <= rr < N and 0 <= cc < N:
            yield rr, cc


def touches(a, b):
    return max(abs(a[0] - b[0]), abs(a[1] - b[1])) <= 1


def counts(boats):
    rows, cols = [0] * N, [0] * N
    for boat in boats:
        for r, c in boat:
            rows[r] += 1
            cols[c] += 1
    return rows, cols


def solve(buoys, dinghies, longboats, row_counts, col_counts, limit=2):
    """Returns (distinct boat sets found, up to limit; search nodes).

    Placements must match the row and column counts of covered cells."""
    buoys = sorted(buoys)
    buoy_set = set(buoys)
    found = set()
    nodes = 0
    boats = []  # tuples of sorted cells
    covered = set()
    claimed = [False] * len(buoys)
    rows, cols = [0] * N, [0] * N

    def free(cell):
        return cell not in buoy_set and rows[cell[0]] < row_counts[cell[0]] and \
            cols[cell[1]] < col_counts[cell[1]] and all(not touches(cell, s) for s in covered)

    def rec(s_left, d_left):
        nonlocal nodes
        nodes += 1
        if len(found) >= limit:
            return
        try:
            i = claimed.index(False)
        except ValueError:
            if rows == row_counts and cols == col_counts:
                found.add(frozenset(boats))
            return
        claimed[i] = True
        options = set()
        for cell in neighbors4(buoys[i]):
            if not free(cell):
                continue
            if s_left:
                options.add((cell,))
            if d_left:
                for other in neighbors4(cell):
                    if free(other):
                        options.add(tuple(sorted((cell, other))))
        for boat in sorted(options):
            for r, c in boat:
                rows[r] += 1
                cols[c] += 1
            if all(rows[r] <= row_counts[r] and cols[c] <= col_counts[c] for r, c in boat):
                boats.append(boat)
                covered.update(boat)
                if len(boat) == 1:
                    rec(s_left - 1, d_left)
                else:
                    rec(s_left, d_left - 1)
                covered.difference_update(boat)
                boats.pop()
            for r, c in boat:
                rows[r] -= 1
                cols[c] -= 1
        claimed[i] = False

    rec(dinghies, longboats)
    return found, nodes


def random_puzzle(dinghies, longboats, rng):
    """Places boats that do not touch, then one buoy beside each boat."""
    covered = set()
    boats = []
    for size in [2] * longboats + [1] * dinghies:
        options = []
        for r in range(N):
            for c in range(N):
                shapes = [((r, c),)] if size == 1 else [((r, c), (r, c + 1)), ((r, c), (r + 1, c))]
                for shape in shapes:
                    if all(0 <= x < N and 0 <= y < N for x, y in shape) and \
                            all(not touches(a, b) for a in shape for b in covered):
                        options.append(shape)
        if not options:
            return None
        boat = rng.choice(options)
        boats.append(boat)
        covered.update(boat)
    buoys = set()
    for boat in boats:
        spots = {n for cell in boat for n in neighbors4(cell)} - covered - buoys
        if not spots:
            return None
        buoys.add(rng.choice(sorted(spots)))
    return buoys, boats


def render(buoys, boats):
    grid = [["."] * N for _ in range(N)]
    for r, c in buoys:
        grid[r][c] = "O"
    letters = iter("AB")
    for boat in boats:
        mark = "1" if len(boat) == 1 else next(letters)
        for r, c in boat:
            grid[r][c] = mark
    return ["".join(row) for row in grid]


def options_for(buoy, buoys):
    """Every boat that could moor at `buoy`: a dinghy or longboat with a cell beside it."""
    options = set()
    for cell in neighbors4(buoy):
        if cell in buoys:
            continue
        options.add((cell,))
        for other in neighbors4(cell):
            if other not in buoys:
                options.add(tuple(sorted((cell, other))))
    return options


def rate(buoys, dinghies, longboats, rows, cols):
    """Solves the board the way a player would and reports the effort.

    Returns (direct, lookahead, rounds, guesses):
    - direct: boats placed because only one spot was left for their buoy.
    - lookahead: spots ruled out by trying them and hitting a contradiction
      after the direct placements that follow.
    - rounds: how many times the player had to fall back on lookahead.
    - guesses: options still open when neither rule makes progress.
    """
    buoys = sorted(buoys)
    buoy_set = set(buoys)

    def prune(options, placed):
        covered = {c for boat in placed.values() for c in boat}
        r, k = counts(placed.values())
        d_left = dinghies - sum(len(b) == 1 for b in placed.values())
        l_left = longboats - sum(len(b) == 2 for b in placed.values())
        pruned = {}
        for buoy, boats in options.items():
            keep = set()
            for boat in boats:
                if (len(boat) == 1 and d_left == 0) or (len(boat) == 2 and l_left == 0):
                    continue
                if any(touches(a, c) for a in boat for c in covered):
                    continue
                rr, kk = r[:], k[:]
                for x, y in boat:
                    rr[x] += 1
                    kk[y] += 1
                if any(rr[x] > rows[x] or kk[y] > cols[y] for x, y in boat):
                    continue
                keep.add(boat)
            if not keep:
                return None
            pruned[buoy] = keep
        for i in range(N):
            for need, have, axis in ((rows[i], r[i], 0), (cols[i], k[i], 1)):
                per_buoy = [[sum(c[axis] == i for c in boat) for boat in boats] for boats in pruned.values()]
                if have + sum(map(max, per_buoy)) < need or have + sum(map(min, per_buoy)) > need:
                    return None
        if sum(all(len(b) == 2 for b in o) for o in pruned.values()) > l_left:
            return None
        if sum(all(len(b) == 1 for b in o) for o in pruned.values()) > d_left:
            return None
        return pruned

    def place_forced(options, placed):
        steps = 0
        while True:
            options = prune(options, placed)
            if options is None:
                return None
            forced = next((b for b, o in options.items() if len(o) == 1), None)
            if forced is None:
                return options, placed, steps
            placed = {**placed, forced: next(iter(options.pop(forced)))}
            steps += 1

    options, placed = {b: options_for(b, buoy_set) for b in buoys}, {}
    direct = lookahead = rounds = 0
    while True:
        options, placed, steps = place_forced(options, placed)
        direct += steps
        if not options:
            break
        changed = False
        for buoy in list(options):
            for boat in list(options[buoy]):
                rest = {b: o for b, o in options.items() if b != buoy}
                if place_forced(rest, {**placed, buoy: boat}) is None:
                    options[buoy] = options[buoy] - {boat}
                    lookahead += 1
                    changed = True
        if not changed:
            break
        rounds += 1
    guesses = sum(len(o) - 1 for o in options.values())
    return direct, lookahead, rounds, guesses


def difficulty(buoys, dinghies, longboats, rows, cols):
    direct, lookahead, rounds, guesses = rate(buoys, dinghies, longboats, rows, cols)
    return round(direct + 2 * lookahead + 6 * rounds + 25 * guesses + 2 * longboats + 0.5 * len(buoys), 1)


def canonical(rows):
    """The same board under its 8 rotations and reflections, as one key."""
    grid = [list(r) for r in rows]
    forms = []
    for _ in range(4):
        grid = [list(r) for r in zip(*grid[::-1])]
        for g in (grid, [r[::-1] for r in grid]):
            forms.append("".join("O" if ch == "O" else "x" if ch != "." else "." for r in g for ch in r))
    return min(forms)


def unique_puzzle(kit, rng):
    while True:
        p = random_puzzle(*kit, rng)
        if not p:
            continue
        buoys, boats = p
        clues = counts(boats)
        if len(solve(buoys, *kit, *clues)[0]) == 1:
            return buoys, boats, clues


def beginner_solves(buoys, rows, cols, solution_cells):
    """Whether a new player solves a dinghy-only board with only the obvious moves:
    - a row or column whose count is met (or is 0) has no more boats,
    - no boat touches another, and every boat sits beside some buoy,
    - a buoy with no boat beside it and one open square left gets a boat there,
    - a row or column needing k more boats with exactly k open squares fills them.
    """
    boat, empty = set(), set(buoys)
    for r in range(N):
        for c in range(N):
            if not any(n in buoys for n in neighbors4((r, c))):
                empty.add((r, c))

    def line(i, axis):
        return [(i, j) if axis == 0 else (j, i) for j in range(N)]

    changed = True
    while changed:
        changed = False
        for cell in [(r, c) for r in range(N) for c in range(N)]:
            if cell not in boat and cell not in empty and any(touches(cell, b) for b in boat):
                empty.add(cell)
                changed = True
        for axis, need in ((0, rows), (1, cols)):
            for i in range(N):
                cells = line(i, axis)
                have = sum(c in boat for c in cells)
                open_ = [c for c in cells if c not in boat and c not in empty]
                if not open_:
                    continue
                if have == need[i]:
                    empty.update(open_)
                    changed = True
                elif have + len(open_) == need[i]:
                    boat.update(open_)
                    changed = True
        for buoy in buoys:
            if any(n in boat for n in neighbors4(buoy)):
                continue
            open_ = [n for n in neighbors4(buoy) if n not in boat and n not in empty]
            if len(open_) == 1:
                boat.add(open_[0])
                changed = True
    return boat == solution_cells


# Kits in the pool, with how many candidates to draw from each. Bigger kits reach
# harder boards, so they get more draws. Buoys = boats <= 7.
KITS = {(3, 0): 400, (4, 0): 600, (5, 0): 800, (6, 0): 800, (7, 0): 1500,
        (2, 1): 300, (3, 1): 500, (4, 1): 600, (5, 1): 1000, (6, 1): 3000,
        (3, 2): 600, (4, 2): 2000, (5, 2): 6000}


def rated(buoys, boats, kit, clues):
    """Difficulty score. A dinghy-only board a beginner finishes with obvious moves
    alone is as easy as its size, whatever the solver needed; one a beginner cannot
    finish ranks at least a little above that."""
    score = difficulty(buoys, *kit, *clues)
    if kit[1] == 0:
        plain = 1.5 * len(buoys)
        if beginner_solves(buoys, *clues, {c for b in boats for c in b}):
            return plain
        return max(score, plain + 3)
    return score


def pick_levels(count, seed):
    """`count` distinct boards, easiest first, with difficulty that never drops."""
    rng = random.Random(seed)
    pool = {}
    for kit, draws in KITS.items():
        for _ in range(draws):
            buoys, boats, clues = unique_puzzle(kit, rng)
            rows = render(buoys, boats)
            key = canonical(rows)
            if key not in pool:
                # Ties go to fewer buoys, then fewer longboats: less to place.
                pool[key] = (rated(buoys, boats, kit, clues), len(buoys), kit[1], rows)
    # Boards above 200 need long chains of guesses and feel like a wall, not a step.
    ranked = [entry for entry in sorted(pool.values()) if entry[0] <= 200]
    print(f"// pool: {len(ranked)} distinct boards", file=sys.stderr)
    # Hard boards are rare, so the last eighth of the levels are the hardest boards in
    # the pool, in order. The rest climb in even steps up to where that tail begins.
    tail = count // 8
    head = count - tail
    low, top, picks, j = ranked[0][0], ranked[-tail][0], [], -1
    for i in range(head):
        target = low + (top - low) * i / head
        j = max(j + 1, next(k for k, entry in enumerate(ranked) if entry[0] >= target))
        j = min(j, len(ranked) - tail - (head - i))
        picks.append(ranked[j][3])
    picks += [entry[3] for entry in ranked[-tail:]]
    return picks


def level_json(number, rows):
    buoys = [(r, c) for r in range(N) for c in range(N) if rows[r][c] == "O"]
    cells = {}
    for r in range(N):
        for c in range(N):
            if rows[r][c] not in ".O":
                cells.setdefault(rows[r][c] + (f"{r},{c}" if rows[r][c] == "1" else ""), []).append([r, c])
    boats = sorted(cells.values())
    dinghies = sum(len(b) == 1 for b in boats)
    longboats = len(boats) - dinghies
    row_counts, col_counts = counts([tuple(map(tuple, b)) for b in boats])
    return {
        "number": number,
        "solution": rows,
        "buoys": [list(b) for b in buoys],
        "boats": boats,
        "dinghies": dinghies,
        "longboats": longboats,
        "rowCounts": row_counts,
        "colCounts": col_counts,
        "difficulty": rated(set(buoys), [tuple(map(tuple, b)) for b in boats], (dinghies, longboats),
                            (row_counts, col_counts)),
    }


def main():
    count = int(sys.argv[1]) if len(sys.argv) > 1 else 300
    seed = int(sys.argv[2]) if len(sys.argv) > 2 else 2026
    levels = [level_json(n + 1, rows) for n, rows in enumerate(pick_levels(count, seed))]
    json.dump({
        "version": 2,
        "size": N,
        "inventory": {"dinghies": 7, "longboats": 2},
        "legend": {"O": "buoy", "1": "dinghy", "A/B": "the two cells of one longboat", ".": "water"},
        "levels": levels,
    }, sys.stdout, separators=(",", ":"))
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
