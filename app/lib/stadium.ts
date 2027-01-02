// A small stadium in 3D, drawn as grey polygons and then turned into dots.
// Red channel = ink, green channel = accent, like the scenes. Units are feet, z is up.
import { courtScale, LINES, MARKS, STROKES, upright } from "./court";
import { letter } from "./floor";
import { drawCity, drawLights, type P3 } from "./toronto";

type Quad = { at: P3[]; mid: P3; face: P3; kind: "seat" | "wall" | "window" | "rim"; seg: number; row: number };

const SEGS = 80;
const ROWS = 9;
const TOP = 66;
const END = 150; // how high the camera stops above the court
const TAU = Math.PI * 2;

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ink = (v: number) => `rgb(${Math.round(clamp(v) * 255)} 0 0)`;
const hot = (v: number) => `rgb(0 ${Math.round(clamp(v) * 255)} 0)`;

/** A rounded rectangle: arenas aren't quite ovals. */
const ring = (rx: number, ry: number, z: number, i: number): P3 => {
  const a = (i / SEGS) * TAU;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [Math.sign(c) * Math.abs(c) ** 0.72 * rx, Math.sign(s) * Math.abs(s) ** 0.72 * ry, z];
};

const QUADS: Quad[] = [];
const strip = (kind: Quad["kind"], row: number, a: P3, b: P3) => {
  for (let i = 0; i < SEGS; i++) {
    const at = [ring(...a, i), ring(...a, i + 1), ring(...b, i + 1), ring(...b, i)];
    const mid = [0, 1, 2].map((k) => (at[0][k] + at[1][k] + at[2][k] + at[3][k]) / 4) as P3;
    const long = Math.hypot(mid[0] / 1.7, mid[1]) || 1;
    const out: P3 = [mid[0] / 1.7 / long, mid[1] / long, 0];
    const face: P3 = kind === "rim" ? [0, 0, 1] : kind === "seat" ? [-out[0] * 0.65, -out[1] * 0.65, 0.76] : out;
    QUADS.push({ at, mid, face, kind, seg: i, row });
  }
};
for (let r = 0; r < ROWS; r++) {
  const at = (k: number): P3 => [mix(58, 124, k / ROWS), mix(36, 92, k / ROWS), 3 + (TOP - 6) * (k / ROWS) ** 1.25];
  strip("seat", r, at(r), at(r + 1));
}
strip("wall", 0, [132, 100, 0], [134, 102, 17]);
strip("window", 0, [134, 102, 17], [138, 106, 50]);
strip("wall", 1, [138, 106, 50], [140, 108, TOP + 4]);
strip("rim", 0, [140, 108, TOP + 4], [124, 92, TOP - 3]);

/** Words painted across the floor, one to a line, in strips: the paint, and the bare floor kept clear round it. In feet. */
const painted = new Map<string, { paint: P3[][]; bare: P3[][] }>();
function paint(text: string, tall: boolean) {
  const key = `${text}${tall}`;
  const made = painted.get(key);
  if (made) return made;
  const lines = text.split(" ").map((line) => letter(line));
  const size = (tall ? 49 : 74) / Math.max(...lines.map((line) => line.w)); // feet to a square of a letter
  const high = size * (tall ? 2.1 : 1); // a narrow court gets tall letters, like on a jersey
  const out = { paint: [] as P3[][], bare: [] as P3[][] };
  // on a phone the court stands on its end, and the words stay upright
  const box = (x0: number, y0: number, x1: number, y1: number) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([a, b]): P3 => (tall ? [b, -a, 0] : [a, b, 0]));
  lines.forEach((line, n) => {
    const left = (-line.w * size) / 2;
    const top = (n - lines.length / 2) * 9.6 * high + 1.3 * high;
    // squares next to each other are one strip, so no seams show between them
    const rows = new Map<number, number[]>();
    for (const [i, j] of line.cells) rows.set(j, [...(rows.get(j) ?? []), i]);
    for (const [j, row] of rows) {
      row.sort((a, b) => a - b);
      for (let i = 0; i < row.length; ) {
        let end = i;
        while (row[end + 1] === row[end] + 1) end++;
        const [x0, x1, y0, y1] = [left + row[i] * size, left + (row[end] + 1) * size, top + j * high, top + (j + 1.04) * high];
        out.paint.push(box(x0, y0, x1, y1));
        out.bare.push(box(x0 - size, y0 - size, x1 + size, y1 + size));
        i = end + 1;
      }
    }
  });
  painted.set(key, out);
  return out;
}

/** Someone in the stands. Too small for these big dots, so Intro.tsx draws them in the players' finer ones. */
export type Fan = {
  x: number;
  y: number;
  /** dots to a foot, where they sit */
  foot: number;
  /** 0 sitting, 1 up with both arms in the air */
  up: number;
  shirt: number;
  home: boolean;
  bold: number;
};

export type Shot = {
  /** What's painted at centre court. */
  name: string;
  /** 0 outside, 1 straight above the court. */
  fly: number;
  /** Only the lines themselves, without the glow, as on narrow windows. */
  thin: boolean;
  /** Seconds since it started: the city lights up, and the cars drive. */
  t: number;
  /** How much of the name is still on the floor, 1 to 0. */
  fresh: number;
  /** How much of the arena's own light is left on the floor: at 0 it's the page's court. */
  glow: number;
  /** The floodlights come on one after another: 0 is none of them, 4 is all. */
  lamps: number;
};

/** The camera at one moment: where a point of the arena is on screen, in dots. */
function camera(w: number, h: number, fly: number) {
  const scale = courtScale(w, h);
  const focal = scale * END;
  // start far enough out to fit the whole building
  const start = focal / ((w * (w > h ? Math.min(0.33, (h / w) * 0.56) : 0.72)) / 280);
  const near = smooth(fly) ** 1.9;
  const far = start * (END / start) ** near;
  // it opens low over the lake, with the city standing behind, then climbs over the rim and looks down
  const pitch = mix(0.17, Math.PI / 2, smooth((fly - 0.08) * 1.35));
  // on a phone it finishes sideways, like the court behind the page
  // it's level a while before it stops, so the name can be read
  const turn = Math.sin(Math.PI * mix(0.17, 1, smooth(fly * 1.24))) * 0.5 + (upright(w, h) ? (Math.PI / 2) * smooth(fly * 1.24) : 0);
  const lift = mix(22, 0, smooth(fly * 1.3));
  const cy = h * mix(w > h ? 0.74 : 0.64, 0.5, smooth(fly * 1.3));
  const [sp, cp, st, ct] = [Math.sin(pitch), Math.cos(pitch), Math.sin(turn), Math.cos(turn)];

  const eye: P3 = [0, far * cp, lift + far * sp];
  const spin = ([x, y, z]: P3): P3 => [x * ct - y * st, x * st + y * ct, z];
  const project = (p: P3): P3 => {
    const [x, y, z] = spin(p);
    const up = z - lift;
    const d = far - (y * cp + up * sp);
    return [w / 2 + (focal * x) / d, cy - (focal * (up * cp - y * sp)) / d, d];
  };
  return { spin, project, eye, far, cp, sp, lift, focal, pitch };
}

/** Where a spot on the floor is, in dots from the middle of the window, and how big things are there: 1 is the page's own
 * size, and 0 is hidden by the near wall. */
export function onFloor(x: number, y: number, w: number, h: number, fly: number): [number, number, number] {
  const { project, pitch } = camera(w, h, fly);
  const [a, b, d] = project([x, y, 0]);
  return [a - w / 2, b - h / 2, (END / d) * clamp((pitch - 0.62) / 0.12)];
}

export function drawStadium(c: CanvasRenderingContext2D, w: number, h: number, { name, fly, thin, t, fresh, glow, lamps }: Shot): Fan[] {
  c.fillStyle = "#000";
  c.fillRect(0, 0, w, h);
  const view = camera(w, h, fly);
  const { spin, project, eye, far, cp, sp, lift } = view;
  const city = clamp((t - 0.1) / 0.7);
  const outside = fly < 0.8; // from there on the camera is inside, and the stands hide the rest
  if (outside) drawCity(c, w, h, view, "behind", city, t);

  if (outside) drawLights(c, view, true, lamps);

  // the floor and its lines
  const poly = (points: P3[], fill: string) => {
    if (points.some((p) => p[2] < 6)) return;
    c.fillStyle = fill;
    c.beginPath();
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  };
  poly([[-54, -32, 0], [54, -32, 0], [54, 32, 0], [-54, 32, 0]].map((p) => project(p as P3)), ink(0.05 * glow));
  for (const e of [-1, 1]) poly([[47 * e, -8, 0], [28 * e, -8, 0], [28 * e, 8, 0], [47 * e, 8, 0]].map((p) => project(p as P3)), hot(0.55 * glow));
  const size = END / far;
  c.lineJoin = "round";
  for (const [width, bright] of thin ? STROKES.slice(-1) : STROKES) {
    c.strokeStyle = `rgb(255 0 0 / ${bright})`;
    c.lineWidth = Math.max(width * size, width < 2 ? 1 : 0);
    c.beginPath();
    LINES.forEach((points) => {
      points.map(([x, y]) => project([x, y, 0])).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    });
    c.stroke();
  }
  c.strokeStyle = `rgb(255 0 0 / ${0.7 * (1 - fresh)})`;
  c.lineWidth = 1.2;
  c.beginPath();
  for (const points of MARKS) points.map(([x, y]) => project([x, y, 0])).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();

  // the name lies over the lines, and wears off as the floor becomes the page's own
  if (fresh) {
    const words = paint(name, upright(w, h));
    c.globalAlpha = fresh;
    for (const strip of words.bare) poly(strip.map(project), "#000");
    for (const strip of words.paint) poly(strip.map(project), "rgb(255 0 255)"); // blue: fresh paint, which Intro.tsx prints without gaps
    c.globalAlpha = 1;
  }

  // everything else, furthest first
  const list = [];
  for (const q of QUADS) {
    const m = spin(q.mid);
    const f = spin(q.face);
    const to = [eye[0] - m[0], eye[1] - m[1], eye[2] - m[2]];
    const open = (f[0] * to[0] + f[1] * to[1] + f[2] * to[2]) / (Math.hypot(...to) * Math.hypot(...f)); // 1 is seen straight on, 0 from the side
    if (open <= 0) continue;
    const at = q.at.map(project);
    list.push({ q, at, d: far - (m[1] * cp + (m[2] - lift) * sp), side: f[0], open });
  }
  list.sort((a, b) => b.d - a.d);
  const hush = mix(1, 0.34, smooth((fly - 0.5) / 0.34)); // the house lights go down over the seats, and stay on the floor
  const inside = smooth((fly - 0.2) / 0.15); // close enough to see who's there
  const bold = mix(1, 0.6, smooth((fly - 0.66) / 0.24));
  const crowd: Fan[] = [];
  /** Someone in the crowd, a little higher off their seat as the wave goes round. */
  const fan = (q: Quad, n: number) => {
    const id = q.seg * 131 + q.row * 17 + n * 5;
    if (rnd(id) > 0.86) return; // an empty seat
    const [a, b] = [((n & 1) + 0.5) / 2 + (rnd(id + 1) - 0.5) * 0.14, n > 1 ? 0.76 : 0.28];
    const on = (k: number) => mix(mix(q.at[0][k], q.at[1][k], a), mix(q.at[3][k], q.at[2][k], a), b);
    const wave = Math.max(0, Math.sin((q.seg / SEGS) * TAU * 2 - t * 5.5 + rnd(id + 2) * 0.7)) ** 2;
    const [x, y, z] = [on(0), on(1), on(2) + wave * 2.2];
    const [bx, by, d] = project([x, y, z + 2]);
    if (d < 6 || bx < -9 || by < -9 || bx > w + 9 || by > h + 9) return;
    const body = rnd(id + 3);
    crowd.push({ x: bx, y: by, foot: view.focal / d, up: wave, shirt: body > 0.72 ? 1 : body > 0.4 ? 0.62 : 0.4, home: body > 0.72, bold });
  };
  for (const { q, at, side, open } of list) {
    let fill: string;
    if (q.kind === "seat") {
      const aisle = q.seg % 8 === 0;
      const deck = q.row === 4;
      const crowd = rnd(q.seg * 31 + q.row * 7);
      fill = deck ? hot(0.75 * mix(hush, 1, 0.3)) : ink((aisle ? 0.05 : mix(0.2 + crowd * 0.4 * (1 - q.row / 14), 0.1, inside)) * hush);
    } else if (q.kind === "window") {
      fill = q.seg % 2 ? ink(0.5 - side * 0.14) : hot(1);
    } else if (q.kind === "rim") fill = ink(0.92);
    else fill = ink((q.row ? 0.62 : 0.4) - side * 0.16);
    poly(at, fill);
    const full = inside * clamp((open - 0.3) / 0.2); // nobody in a stand seen edge-on: they'd pile up over its wall
    if (full && q.kind === "seat" && q.row !== 4 && q.seg % 8) for (let n = 0; n < 4; n++) if (rnd(q.seg * 7 + q.row * 3 + n) < full) fan(q, n);
  }
  if (!outside) return crowd;
  drawLights(c, view, false, lamps);
  drawCity(c, w, h, view, "front", city, t);
  return crowd;
}
