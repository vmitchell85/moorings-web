/**
 * Moorings rules, shared by the board and the win check.
 *
 * A board is a list of boats: { kind: 'dinghy' | 'longboat', cells: [index] | [index, index] },
 * where index = row * SIZE + col.
 */
export const SIZE = 6;

export const rowOf = (index) => Math.floor(index / SIZE);
export const colOf = (index) => index % SIZE;

export function orthogonalNeighbors(index) {
    const row = rowOf(index);
    const col = colOf(index);
    const neighbors = [];
    if (row > 0) neighbors.push(index - SIZE);
    if (row < SIZE - 1) neighbors.push(index + SIZE);
    if (col > 0) neighbors.push(index - 1);
    if (col < SIZE - 1) neighbors.push(index + 1);
    return neighbors;
}

export function areSideBySide(a, b) {
    return orthogonalNeighbors(a).includes(b);
}

function touches(boatA, boatB) {
    return boatA.cells.some((a) =>
        boatB.cells.some((b) => Math.abs(rowOf(a) - rowOf(b)) <= 1 && Math.abs(colOf(a) - colOf(b)) <= 1),
    );
}

/** Buoy indexes beside any square of the boat. */
function buoysBeside(boat, buoySet) {
    const found = new Set();
    for (const cell of boat.cells) {
        for (const neighbor of orthogonalNeighbors(cell)) {
            if (buoySet.has(neighbor)) found.add(neighbor);
        }
    }
    return [...found];
}

/** Size of the largest pairing of boats to distinct buoys beside them. */
function largestPairing(options) {
    const buoyOwner = new Map();
    const tryBoat = (boat, seen) => {
        for (const buoy of options[boat]) {
            if (seen.has(buoy)) continue;
            seen.add(buoy);
            if (!buoyOwner.has(buoy) || tryBoat(buoyOwner.get(buoy), seen)) {
                buoyOwner.set(buoy, boat);
                return true;
            }
        }
        return false;
    };
    let paired = 0;
    for (let boat = 0; boat < options.length; boat++) {
        if (tryBoat(boat, new Set())) paired++;
    }
    return paired;
}

/**
 * Checks a board against a level.
 *
 * @returns {{ badBoats: Set<number>, rowCounts: number[], colCounts: number[], dinghies: number, longboats: number, solved: boolean }}
 */
export function evaluate(level, boats) {
    const buoySet = new Set(level.buoys.map(([row, col]) => row * SIZE + col));
    const rowCounts = Array(SIZE).fill(0);
    const colCounts = Array(SIZE).fill(0);
    const badBoats = new Set();
    let dinghies = 0;
    let longboats = 0;

    const options = boats.map((boat) => buoysBeside(boat, buoySet));

    boats.forEach((boat, i) => {
        if (boat.kind === 'dinghy') dinghies++;
        else longboats++;
        for (const cell of boat.cells) {
            rowCounts[rowOf(cell)]++;
            colCounts[colOf(cell)]++;
        }
        if (options[i].length === 0) badBoats.add(i);
        for (let j = i + 1; j < boats.length; j++) {
            if (touches(boat, boats[j])) {
                badBoats.add(i);
                badBoats.add(j);
            }
        }
    });

    const solved =
        badBoats.size === 0 &&
        dinghies === level.dinghies &&
        longboats === level.longboats &&
        boats.length === buoySet.size &&
        rowCounts.every((count, row) => count === level.rowCounts[row]) &&
        colCounts.every((count, col) => count === level.colCounts[col]) &&
        largestPairing(options) === buoySet.size;

    return { badBoats, rowCounts, colCounts, dinghies, longboats, solved };
}
