// Reads a hand-laid square (twenty by eleven letters) into pieces to draw and solids that stop feet, stop eyes
// and throw shade.

export const WIDE = 20;
export const DEEP = 11;

const box = (x0, x1, z0, z1, y0, y1, more) => ({ shape: 'box', x0, x1, z0, z1, y0, y1, ...more });
const drum = (x, z, r, y0, y1, more) => ({ shape: 'drum', x, z, r, y0, y1, ...more });

/** What each letter of a square stands for. `span` letters join with their neighbours into one long piece. */
const LETTERS = {
  '#': { kind: 'wall', span: 'block' },
  H: { kind: 'house', span: 'block' },
  h: { kind: 'hedge', span: 'block' },
  '=': { kind: 'sail', span: 'block' },
  '~': { kind: 'water', span: 'block' },
  L: { kind: 'laundry', span: 'row' },
  S: { kind: 'stall', span: 'row' },
  G: { kind: 'gnomon', span: 'block' },
  F: { kind: 'fountain', span: 'block' },
  o: { kind: 'column' },
  c: { kind: 'crate' },
  b: { kind: 'barrel' },
  T: { kind: 'tree' },
  t: { kind: 'pot' },
  s: { kind: 'statue' },
  V: { kind: 'vat' },
};

function solidsOf(p) {
  const { x, z, w, d } = p, cx = x + w / 2, cz = z + d / 2;
  switch (p.kind) {
    case 'wall': return [box(x, x + w, z, z + d, 0, 1.7)];
    case 'house': return [box(x, x + w, z, z + d, 0, 2.5), box(x - 0.1, x + w + 0.1, z - 0.1, z + d + 0.1, 2.5, 2.75)];
    case 'hedge': return [box(x + 0.08, x + w - 0.08, z + 0.08, z + d - 0.08, 0, 1.25)];
    case 'sail': return [box(x, x + w, z, z + d, 2, 2.06, { high: true })];
    case 'water': return [box(x, x + w, z, z + d, 0, 0.02, { shades: false, look: false })];
    case 'laundry': return [box(x, x + w, cz - 0.05, cz + 0.05, 0.3, 2, { open: true })];
    case 'stall': return [box(x + 0.05, x + w - 0.05, z + 0.1, z + 0.9, 0, 1), box(x - 0.15, x + w + 0.15, z - 0.1, z + 1.12, 1.66, 1.74, { high: true })];
    case 'gnomon': return Array.from({ length: 4 }, (_, i) => box(x + w * 0.2, x + w * 0.8, z + (d * i) / 4, z + (d * (i + 1)) / 4, 0, 4 - i * 0.95));
    case 'fountain': return [drum(cx, cz, w * 0.48, 0, 0.5), drum(cx, cz, 0.2, 0.5, 1.9, { open: true })];
    case 'column': return [drum(cx, cz, 0.3, 0, 2.8)];
    case 'crate': return [box(x + 0.08, x + 0.92, z + 0.08, z + 0.92, 0, 1.05)];
    case 'barrel': return [drum(cx, cz, 0.38, 0, 1.02)];
    case 'tree': return [drum(cx, cz, 0.2, 0, 1.2, { look: false }), { shape: 'ball', x: cx, z: cz, r: 1.05, y0: 1.15, y1: 2.85, high: true }];
    case 'pot': return [drum(cx, cz, 0.34, 0, 0.8)];
    case 'statue': return [box(x + 0.12, x + 0.88, z + 0.12, z + 0.88, 0, 1), drum(cx, cz, 0.27, 1, 2.6, { high: true })];
    case 'vat': return [drum(cx, cz, 0.47, 0, 0.75)];
    default: return [];
  }
}

/** Joins equal letters into rectangles, then lists the pieces, solids, loot, way in and way out. */
export function readSquare(rows) {
  const used = rows.map((r) => Array.from(r, () => false));
  const pieces = [], loot = [];
  let entry = [0.5, 5.5], exit = [19.5, 5.5];
  for (let z = 0; z < DEEP; z++) {
    for (let x = 0; x < WIDE; x++) {
      const c = rows[z][x];
      if (c === 'P') loot.push([x + 0.5, z + 0.5]);
      if (c === 'A') entry = [x + 0.5, z + 0.5];
      if (c === 'Z') exit = [x + 0.5, z + 0.5];
      const what = LETTERS[c];
      if (!what || used[z][x]) continue;
      let w = 1, d = 1;
      if (what.span) {
        while (x + w < WIDE && rows[z][x + w] === c && !used[z][x + w]) w++;
        const rowSame = (zz) => zz < DEEP && Array.from({ length: w }, (_, i) => rows[zz][x + i] === c && !used[zz][x + i]).every(Boolean);
        if (what.span === 'block') while (rowSame(z + d)) d++;
      }
      for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) used[z + j][x + i] = true;
      pieces.push({ kind: what.kind, x, z, w, d });
    }
  }
  const solids = pieces.flatMap((p) => solidsOf(p));
  const edge = [box(-1.2, 0, -2, DEEP + 1, 0, 1.9, { rim: true }), box(WIDE, WIDE + 1.2, -2, DEEP + 1, 0, 1.9, { rim: true }), box(-1, WIDE + 1, -2, 0, 0, 2.4, { rim: true }), box(-1, WIDE + 1, DEEP, DEEP + 0.4, 0, 0.45, { rim: true })];
  return { pieces, solids: [...solids, ...edge], loot, entry, exit };
}
