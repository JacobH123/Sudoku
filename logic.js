// Puzzle generation. Cells are a flat array of 81 numbers, 0 = empty.
const UNITS = [];
for (let i = 0; i < 9; i++) {
  const r = [], c = [], b = [];
  for (let j = 0; j < 9; j++) {
    r.push(i * 9 + j);
    c.push(j * 9 + i);
    b.push(Math.floor(i / 3) * 27 + (i % 3) * 3 + Math.floor(j / 3) * 9 + (j % 3));
  }
  UNITS.push(r, c, b);
}
const PEERS = Array.from({ length: 81 }, (_, i) =>
  [...new Set(UNITS.filter(u => u.includes(i)).flat())].filter(p => p !== i));

const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const candidates = (g, i) => {
  const used = new Set(PEERS[i].map(p => g[p]));
  return [1,2,3,4,5,6,7,8,9].filter(n => !used.has(n));
};
// Counts solutions up to `limit`; leaves the first one found in `out`.
function solve(g, limit, out, random) {
  let best = -1, opts = null;
  for (let i = 0; i < 81; i++) {
    if (g[i]) continue;
    const c = candidates(g, i);
    if (!opts || c.length < opts.length) { best = i; opts = c; }
    if (c.length < 2) break;
  }
  if (best < 0) { if (out && !out.length) out.push(...g); return 1; }
  if (random) shuffle(opts);
  let count = 0;
  for (const n of opts) {
    g[best] = n;
    count += solve(g, limit - count, out, random);
    g[best] = 0;
    if (count >= limit) break;
  }
  return count;
}
// Can it be finished with single-candidate logic? hidden=true also allows hidden singles.
function solvable(puzzle, hidden) {
  const g = puzzle.slice();
  let moved = true;
  while (moved) {
    moved = false;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const c = candidates(g, i);
      if (c.length === 1) { g[i] = c[0]; moved = true; }
    }
    if (moved || !hidden) continue;
    for (const u of UNITS) for (let n = 1; n <= 9; n++) {
      if (u.some(i => g[i] === n)) continue;
      const spots = u.filter(i => !g[i] && candidates(g, i).includes(n));
      if (spots.length === 1) { g[spots[0]] = n; moved = true; }
    }
  }
  return g.every(Boolean);
}
// easy: simple singles. medium: needs no more than hidden singles. hard: needs more than that.
function generate(level) {
  for (let attempt = 0; ; attempt++) {
    const solution = [];
    solve(Array(81).fill(0), 1, solution, true);
    const puzzle = solution.slice();
    let clues = 81;
    const floor = level === 'easy' ? 38 : 17;
    for (const i of shuffle([...Array(81).keys()])) {
      if (clues <= floor) break;
      const keep = puzzle[i];
      puzzle[i] = 0;
      const ok = level === 'easy' ? solvable(puzzle, false)
        : level === 'medium' ? solvable(puzzle, true)
        : solve(puzzle.slice(), 2) === 1;
      if (ok) clues--; else puzzle[i] = keep;
    }
    if (level === 'medium' && solvable(puzzle, false) && attempt < 20) continue;
    if (level === 'hard' && solvable(puzzle, true) && attempt < 40) continue;
    return { puzzle, solution };
  }
}
if (typeof module !== 'undefined') module.exports = { generate, solve, solvable, PEERS };
