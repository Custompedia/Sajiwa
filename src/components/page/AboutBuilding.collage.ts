/*
 * The building collage: photos cut from one slanted block by straight lines,
 * so the cream gaps between them draw stacked diagonals like the logogram's
 * bars. Every line is a·x + b·y = c in box units (the box is W x H); a piece is
 * the quad between four lines [top, right, bottom, left]. Inner lines are
 * pulled back by half the gap on each side, outer edges are not.
 *
 * Shared by the markup (positions and clip-paths) and the motion (which way
 * each outer piece leaves the screen), so the two never disagree.
 */

type Line = { a: number; b: number; c: number; outer?: boolean };
type Pt = [number, number];

/** Rise of the cuts, as in the logogram's bars (about 8 degrees). */
const SLOPE = 0.14;
/** Lean of the near-vertical cuts, like the frames' side edges. */
const LEAN = 0.08;
const GAP = 1.4;

/** y = c - SLOPE·x */
const cut = (yAtX: number, x: number, outer = false): Line => ({ a: SLOPE, b: 1, c: yAtX + SLOPE * x, outer });
/** x = c - LEAN·y */
const post = (xAtY: number, y: number, outer = false): Line => ({ a: 1, b: LEAN, c: xAtY + LEAN * y, outer });
const side = (x: number): Line => ({ a: 1, b: 0, c: x, outer: true });

function meet(p: Line, q: Line): Pt {
  const det = p.a * q.b - q.a * p.b;
  return [(p.c * q.b - q.c * p.b) / det, (p.a * q.c - q.a * p.c) / det];
}

export type Piece = {
  /** Box-relative position and size, in percent. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** The quad, in percent of the piece's own box. */
  clip: string;
  /** Unit direction from the box centre to the piece (for leaving the screen). */
  dx: number;
  dy: number;
};

const r = (n: number) => Math.round(n * 100) / 100;

function piece(W: number, H: number, [top, right, bottom, left]: Line[]): Piece {
  const raw = [meet(top, left), meet(top, right), meet(bottom, right), meet(bottom, left)];
  const cx = raw.reduce((s, p) => s + p[0], 0) / 4;
  const cy = raw.reduce((s, p) => s + p[1], 0) / 4;
  // move every inner line half a gap towards the piece's centre
  const inset = [top, right, bottom, left].map((l) => {
    if (l.outer) return l;
    const n = Math.hypot(l.a, l.b);
    return { ...l, c: l.c + (Math.sign(l.a * cx + l.b * cy - l.c) * GAP) / 2 * n };
  });
  const [t, rt, b, lf] = inset;
  const pts = [meet(t, lf), meet(t, rt), meet(b, rt), meet(b, lf)];
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
  const dx = cx - W / 2, dy = cy - H / 2;
  const len = Math.max(Math.abs(dx) / W, Math.abs(dy) / H) || 1;
  return {
    x: r((x0 / W) * 100),
    y: r((y0 / H) * 100),
    w: r((w / W) * 100),
    h: r((h / H) * 100),
    clip: `polygon(${pts.map(([px, py]) => `${r(((px - x0) / w) * 100)}% ${r(((py - y0) / h) * 100)}%`).join(", ")})`,
    dx: r(dx / W / len),
    dy: r(dy / H / len),
  };
}

/*
 * Landscape (3:2, 150 x 100): a centre column holds the facade between a thin
 * strip above and below; two pieces on each side. Index 0 is always the facade.
 */
function landscape(): Piece[] {
  const W = 150, H = 100;
  const top = cut(21, 0, true), bottom = cut(100, 0, true);
  const l = side(0), rt = side(W);
  const v1 = post(40, 50), v2 = post(110, 50);
  const mainTop = cut(30, 75), mainBottom = cut(72, 75);
  const leftCut = cut(58, 19), rightCut = cut(40, 131);
  return [
    piece(W, H, [mainTop, v2, mainBottom, v1]),
    piece(W, H, [top, v1, leftCut, l]),
    piece(W, H, [top, rt, rightCut, v2]),
    piece(W, H, [leftCut, v1, bottom, l]),
    piece(W, H, [rightCut, rt, bottom, v2]),
    piece(W, H, [top, v2, mainTop, v1]),
    piece(W, H, [mainBottom, v2, bottom, v1]),
  ];
}

/* Portrait (2:3, 100 x 150): two pieces above the facade, four below in two rows. */
function portrait(): Piece[] {
  const W = 100, H = 150;
  const top = cut(14, 0, true), bottom = cut(150, 0, true);
  const l = side(0), rt = side(W);
  const h1 = cut(36, 50), h2 = cut(98, 50), h3 = cut(126, 50);
  const vTop = post(58, 20), vMid = post(40, 112), vLow = post(64, 138);
  return [
    piece(W, H, [h1, rt, h2, l]),
    piece(W, H, [top, vTop, h1, l]),
    piece(W, H, [top, rt, h1, vTop]),
    piece(W, H, [h2, vMid, h3, l]),
    piece(W, H, [h2, rt, h3, vMid]),
    piece(W, H, [h3, vLow, bottom, l]),
    piece(W, H, [h3, rt, bottom, vLow]),
  ];
}

export const COLLAGE = { landscape: landscape(), portrait: portrait() };

/** The facade's mask once it has filled the screen: every corner well past the edges. */
export const OPEN_CLIP = "polygon(-30% -30%, 130% -30%, 130% 130%, -30% 130%)";
