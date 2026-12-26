import { hot, ink, type Ctx } from "./scenes";

// The four project pictures on the front page. They're a set: one object in the middle, the same light behind it,
// and one touch of orange. Same rules as the scenes: red channel = ink, green channel = accent.
type Still = (c: Ctx, w: number, h: number) => void;
export type StillName = "uncle" | "aortic" | "polymolt" | "sinatra";

const TAU = Math.PI * 2;

/** Lamp light on the wall behind, falling off towards the corners. */
function wall(c: Ctx, w: number, h: number) {
  const g = c.createRadialGradient(w / 2, h * 0.45, h * 0.1, w / 2, h * 0.45, w * 0.62);
  g.addColorStop(0, ink(0.4));
  g.addColorStop(0.6, ink(0.17));
  g.addColorStop(1, ink(0.02));
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}
const block = (c: Ctx, fill: string | CanvasGradient, x: number, y: number, w: number, h: number, r: number) => {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};

/** A headset, and the moustache you'll have by then. */
const uncle: Still = (c, w, h) => {
  wall(c, w, h);
  const u = Math.min(h / 44, w / 75);
  c.setTransform(u, 0, 0, u, w / 2, h / 2);
  // strap
  block(c, "#000", -34, -10, 68, 11, 3);
  block(c, ink(0.55), -33, -9, 66, 9, 2);
  // body: dark outline, lit from above
  block(c, "#000", -25, -17, 50, 26, 9);
  const shell = c.createLinearGradient(0, -16, 0, 8);
  shell.addColorStop(0, ink(1));
  shell.addColorStop(0.5, ink(0.92));
  shell.addColorStop(1, ink(0.5));
  block(c, shell, -23, -15, 46, 22, 8);
  // cameras
  for (const x of [-14, 0, 14]) block(c, "#000", x - 2.5, -9, 5, 10, 2.5);
  // moustache
  c.fillStyle = "#000";
  const curl = (grow: number, fill: string) => {
    c.fillStyle = fill;
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, 11 - grow);
      c.bezierCurveTo(side * 6, 8 - grow, side * 13, 11 - grow, side * (18 + grow), 9 - grow);
      c.bezierCurveTo(side * (17 + grow), 17 + grow, side * 7, 19 + grow, 0, 14 + grow);
      c.fill();
    }
  };
  curl(1.5, "#000");
  curl(0, hot(1));
  c.resetTransform();
};

/** The aorta, and the one branch it just found. */
const aortic: Still = (c, w, h) => {
  wall(c, w, h);
  const u = Math.min(h / 44, w / 75);
  c.setTransform(u, 0, 0, u, w / 2, h / 2);
  c.lineCap = "round";
  const tube = (width: number, points: () => void) => {
    // from the dark edge to the bright middle
    for (const [k, v] of [[1.35, 0], [1, 0.45], [0.72, 0.75], [0.38, 1]]) {
      c.strokeStyle = ink(v);
      c.lineWidth = width * k;
      c.beginPath();
      points();
      c.stroke();
    }
  };
  for (const [x, lean] of [[-7, -5], [1, 0], [9, 6]]) tube(4.5, () => {
    c.moveTo(x, -8);
    c.quadraticCurveTo(x, -16, x + lean, -28);
  });
  tube(12, () => {
    c.moveTo(-15, 30);
    c.lineTo(-15, 6);
    c.bezierCurveTo(-15, -13, 17, -13, 17, 6);
    c.lineTo(17, 30);
  });
  c.strokeStyle = "#000";
  c.lineWidth = 5;
  c.beginPath();
  c.arc(9, -11, 7.5, 0, TAU);
  c.stroke();
  c.strokeStyle = hot(1);
  c.lineWidth = 2.4;
  c.stroke();
  c.resetTransform();
};

/** A price being argued over. */
const polymolt: Still = (c, w, h) => {
  wall(c, w, h);
  const bars = [0.3, 0.42, 0.34, 0.52, 0.46, 0.38, 0.56, 0.66, 0.58, 0.8];
  const step = w / (bars.length + 0.6);
  const base = h - 5;
  bars.forEach((v, i) => {
    const x = Math.round(step * (i + 0.42));
    const wide = Math.max(3, Math.round(step * 0.62));
    const tall = Math.round(v * (h - 12));
    const last = i === bars.length - 1;
    c.fillStyle = "#000";
    c.fillRect(x - 1, base - tall - 1, wide + 2, tall + 1);
    const g = c.createLinearGradient(0, base - tall, 0, base);
    g.addColorStop(0, last ? hot(1) : ink(1));
    g.addColorStop(1, last ? hot(0.75) : ink(0.3));
    c.fillStyle = g;
    c.fillRect(x, base - tall, wide, tall);
  });
  c.fillStyle = ink(1);
  c.fillRect(0, base, w, 1);
};

/** What you hummed, over the key it landed on. */
const sinatra: Still = (c, w, h) => {
  wall(c, w, h);
  const top = Math.round(h * 0.5);
  const keys = 9;
  for (let x = 2; x < w - 1; x += 3) {
    const k = x / w;
    const loud = Math.abs(Math.sin(k * 9.5) * 0.65 + Math.sin(k * 23) * 0.35) * Math.sin(k * Math.PI);
    const tall = 1 + Math.round(loud * h * 0.19);
    c.fillStyle = "#000";
    c.fillRect(x - 1, h * 0.25 - tall - 1, 4, tall * 2 + 2);
    c.fillStyle = ink(1);
    c.fillRect(x, h * 0.25 - tall, 2, tall * 2);
  }
  c.fillStyle = "#000";
  c.fillRect(0, top - 1, w, h);
  const edge = (i: number) => Math.round((i * w) / keys);
  for (let i = 0; i < keys; i++) {
    const g = c.createLinearGradient(0, top, 0, h);
    g.addColorStop(0, i === 5 ? hot(1) : ink(0.7));
    g.addColorStop(0.5, i === 5 ? hot(1) : ink(1));
    c.fillStyle = g;
    c.fillRect(edge(i) + 1, top, edge(i + 1) - edge(i) - 1, h);
  }
  c.fillStyle = "#000";
  for (const i of [1, 2, 4, 5, 6, 8]) c.fillRect(edge(i) - 2, top, 5, Math.round(h * 0.28));
};

export const stills: Record<StillName, Still> = { uncle, aortic, polymolt, sinatra };
