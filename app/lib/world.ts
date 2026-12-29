// Everything the fly-in flies through, as one list of triangles: a night city, the name in blocks, the arena and two hoops.
// Units are feet. x runs along the court, y away from the camera, z up. The court's middle is at 0,0,0.
import { letter } from "./floor";

type P3 = [number, number, number];

/** What a triangle is made of. The shader in flight.ts paints each one differently. */
export const KIND = { ground: 0, building: 1, tower: 2, block: 3, seat: 4, wall: 5, glass: 6, roof: 7, court: 8, hoop: 9, board: 10, net: 11, beam: 12 };
/** Numbers per corner: where, which way it faces, where on its own surface, kind, and a random number of its own. */
export const STRIDE = 10;

const TAU = Math.PI * 2;
export const TOP = 66; // the arena's rim
/** The name hangs in the sky here, facing the camera. The second word is bigger, so both are as wide as each other. */
export const SIGN = { y: -210, foot: 85, deep: 14, wide: 287 };

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const cross = (a: P3, b: P3, c: P3): P3 => {
  const [u, v] = [b.map((n, i) => n - a[i]), c.map((n, i) => n - a[i])];
  const n: P3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const long = Math.hypot(...n) || 1;
  return [n[0] / long, n[1] / long, n[2] / long];
};
/** A rounded rectangle: arenas aren't quite ovals. */
const SEGS = 80;
const oval = ([rx, ry, z]: P3, i: number): P3 => {
  const a = (i / SEGS) * TAU;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return [Math.sign(c) * Math.abs(c) ** 0.72 * rx, Math.sign(s) * Math.abs(s) ** 0.72 * ry, z];
};

/** The middle of the O in the second word: the way through. */
export function gap(words: string[]) {
  const last = words[words.length - 1];
  const cell = SIGN.wide / letter(last).w;
  const at = Math.max(0, last.toUpperCase().indexOf("O"));
  return { x: (at * 6 + 2.5 - letter(last).w / 2) * cell, z: SIGN.foot + 3.5 * cell };
}

/** `beams` is where the see-through part of the list starts. */
export function world(words: string[]) {
  const out: number[] = [];
  const quad = (at: P3[], uv: number[][], kind: number, seed = 0, face = cross(at[0], at[1], at[2])) => {
    for (const i of [0, 1, 2, 0, 2, 3]) out.push(...at[i], ...face, uv[i][0], uv[i][1], kind, seed);
  };
  /** A box without a bottom, unless it floats. Its sides measure uv in feet, or 0 to 1 when `unit` is set. */
  const box = ([x0, y0, z0]: P3, [x1, y1, z1]: P3, kind: number, seed = 0, unit = false) => {
    const uv = (w: number, h: number) => (unit ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0, 0], [w, 0], [w, h], [0, h]]);
    const [w, d, h] = [x1 - x0, y1 - y0, z1 - z0];
    quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], uv(w, h), kind, seed);
    quad([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], uv(d, h), kind, seed);
    quad([[x1, y1, z0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]], uv(w, h), kind, seed);
    quad([[x0, y1, z0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]], uv(d, h), kind, seed);
    quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[0, 0], [1, 0], [1, 1], [0, 1]], kind, seed);
    if (unit) quad([[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]], uv(w, d), kind, seed);
  };

  // the streets
  quad([[-2600, -2600, -3], [2600, -2600, -3], [2600, 2200, -3], [-2600, 2200, -3]], [[0, 0], [1, 0], [1, 1], [0, 1]], KIND.ground);
  // downtown: a canyon of towers first, then low roofs, so the name and the arena come into view all at once
  for (let row = 0, y = -2300; y < 1500; y += 116, row++)
    for (let col = -8; col < 8; col++) {
      const seed = rnd(row * 53 + col * 7 + 3);
      const x = (col + 0.5) * 130;
      const inner = col === 0 || col === -1;
      if (Math.abs(x) < 235 && Math.abs(y + 50) < 260) continue; // the arena's block
      if (Math.abs(x - 330) < 70 && Math.abs(y - 150) < 90) continue; // the tower's
      const canyon = y < -1050;
      const behind = y > 200;
      const tall = canyon ? mix(inner ? 170 : 200, inner ? 430 : 620, seed) : behind ? mix(60, 330, seed ** 1.6) : mix(18, Math.abs(x) < 280 ? 62 : 190, seed);
      const w = mix(33, 44, rnd(seed * 91));
      const d = mix(34, 48, rnd(seed * 17));
      box([x - w, y - d, -3], [x + w, y + d, tall], KIND.building, seed);
      if (canyon && seed > 0.35) box([x - w * 0.6, y - d * 0.6, tall], [x + w * 0.6, y + d * 0.6, tall * 1.2], KIND.building, seed * 0.7);
    }

  // the CN Tower, shorter than the real one so it fits beside the name
  const tower: [number, number][] = [[0, 34], [60, 21], [160, 14], [300, 9.5], [352, 8.5], [354, 26], [362, 34], [374, 34], [384, 24], [388, 9], [450, 7], [452, 13], [462, 13], [465, 4], [520, 3], [580, 0.8]];
  for (let i = 1; i < tower.length; i++)
    for (let k = 0; k < 14; k++) {
      const at = ([z, r]: [number, number], n: number): P3 => [330 + Math.cos((n / 14) * TAU) * r, 150 + Math.sin((n / 14) * TAU) * r, z];
      quad([at(tower[i - 1], k), at(tower[i - 1], k + 1), at(tower[i], k + 1), at(tower[i], k)], [[k, tower[i - 1][0]], [k + 1, tower[i - 1][0]], [k + 1, tower[i][0]], [k, tower[i][0]]], KIND.tower);
    }

  // the name, one block per pixel of the letters painted on the court
  let foot = SIGN.foot;
  [...words].reverse().forEach((word, n) => {
    const { cells, w } = letter(word);
    const size = SIGN.wide / w;
    cells.forEach(([i, j], k) => {
      const x = (i - w / 2) * size;
      const z = foot + (6 - j) * size;
      box([x, SIGN.y, z], [x + size, SIGN.y + SIGN.deep, z + size], KIND.block, rnd(k * 13 + n * 977 + 5), true);
    });
    foot += size * 7 + 15;
  });

  // the arena
  const strip = (kind: number, a: P3, b: P3, row = 0) => {
    for (let i = 0; i < SEGS; i++) {
      const at = [oval(a, i), oval(a, i + 1), oval(b, i + 1), oval(b, i)];
      quad(at, [[i, row], [i + 1, row], [i + 1, row + 1], [i, row + 1]], kind, rnd(i * 31 + row * 7), kind === KIND.seat ? [0, 0, 1] : undefined);
    }
  };
  const ROWS = 9;
  const bowl = (k: number): P3 => [mix(58, 124, k / ROWS), mix(36, 92, k / ROWS), 3 + (TOP - 6) * (k / ROWS) ** 1.25];
  strip(KIND.wall, [58, 36, 0], [58, 36, 3]);
  for (let r = 0; r < ROWS; r++) strip(KIND.seat, bowl(r), bowl(r + 1), r);
  strip(KIND.wall, [132, 100, -3], [134, 102, 17]);
  strip(KIND.glass, [134, 102, 17], [138, 106, 50]);
  strip(KIND.wall, [138, 106, 50], [140, 108, TOP + 4]);
  strip(KIND.roof, [140, 108, TOP + 4], [124, 92, TOP - 3]);
  quad([[-60, -38, 0], [60, -38, 0], [60, 38, 0], [-60, 38, 0]], [[0, 0], [1, 0], [1, 1], [0, 1]], KIND.court);

  // the hoops
  for (const e of [-1, 1]) {
    const rim = (i: number, k: number): P3 => {
      const [a, b] = [(i / 32) * TAU, (k / 6) * TAU];
      const r = 0.77 + Math.cos(b) * 0.05;
      return [41.75 * e + Math.cos(a) * r, Math.sin(a) * r, 10 + Math.sin(b) * 0.05];
    };
    for (let i = 0; i < 32; i++) for (let k = 0; k < 6; k++) quad([rim(i, k), rim(i + 1, k), rim(i + 1, k + 1), rim(i, k + 1)], [[0, 0], [1, 0], [1, 1], [0, 1]], KIND.hoop, 1);
    const [near, far] = [43 * e, 43.15 * e];
    const glass = near - 0.04 * e; // just clear of the board itself, or the two would flicker
    quad([[glass, -3, 9.4], [glass, 3, 9.4], [glass, 3, 13], [glass, -3, 13]], [[-3, 0], [3, 0], [3, 3.6], [-3, 3.6]], KIND.board);
    box([Math.min(near, far), -3, 9.4], [Math.max(near, far), 3, 13], KIND.hoop, 0.3);
    box([Math.min(42.5 * e, near), -0.25, 9.85], [Math.max(42.5 * e, near), 0.25, 10], KIND.hoop, 1);
    box([Math.min(far, 50 * e), -0.3, 10.6], [Math.max(far, 50 * e), 0.3, 11.2], KIND.hoop, 0.35);
    box([Math.min(49.4 * e, 50.4 * e), -0.5, 0], [Math.max(49.4 * e, 50.4 * e), 0.5, 11.2], KIND.hoop, 0.35);
    // the net: twelve cords one way round, twelve the other, narrowing as they go down
    const LOOPS = 5;
    const cord = (turn: number, level: number): P3 => {
      const r = mix(0.76, 0.42, (level / LOOPS) ** 0.7);
      return [41.75 * e + Math.cos(turn) * r, Math.sin(turn) * r, 9.96 - level * 0.34];
    };
    for (const way of [-1, 1])
      for (let i = 0; i < 12; i++)
        for (let l = 0; l < LOOPS; l++) {
          const turn = (i / 12) * TAU + (way * l * TAU) / 24;
          const next = turn + (way * TAU) / 24;
          quad([cord(turn, l), cord(turn + 0.05, l), cord(next + 0.05, l + 1), cord(next, l + 1)], [[e, l / LOOPS], [e, l / LOOPS], [e, (l + 1) / LOOPS], [e, (l + 1) / LOOPS]], KIND.net);
        }
  }

  // searchlights over the arena. The shader swings them, so all a corner knows is its side and how far up it is
  const beams = out.length / STRIDE;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.4;
    const at: P3 = [Math.cos(a) * 128, Math.sin(a) * 96, TOP];
    quad([at, at, at, at], [[-1, 0], [1, 0], [1, 1], [-1, 1]], KIND.beam, i, [a, 0, 0]);
  }
  return { corners: new Float32Array(out), beams };
}
