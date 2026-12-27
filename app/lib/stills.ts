import { hot, ink, type Ctx } from "./scenes";

// The project pictures on the front page and on Work. They're a set: one object in the middle, the same light behind it,
// and one touch of orange. Same rules as the scenes: red channel = ink, green channel = accent.
type Still = (c: Ctx, w: number, h: number) => void;
export type StillName = "uncle" | "aortic" | "polymolt" | "sinatra" | "forward" | "beaver" | "underground" | "fpga";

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

/** Who you meet in the headset: yourself at 70, with the brows, the round glasses and the moustache. */
const uncle: Still = (c, w, h) => {
  wall(c, w, h);
  const u = Math.min(h / 44, w / 75);
  c.setTransform(u, 0, 0, u, w / 2, h / 2);
  c.lineCap = "round";
  for (const side of [-1, 1]) {
    // glasses: dark round the outside so they stand off the wall, dark inside so they read as glass
    c.beginPath();
    c.arc(side * 11.5, -3.5, 10.5, 0, TAU);
    c.fillStyle = "#000";
    c.fill();
    c.beginPath();
    c.arc(side * 11.5, -3.5, 7.8, 0, TAU);
    c.lineWidth = 3;
    c.strokeStyle = ink(1);
    c.stroke();
    block(c, ink(1), side * 11.5, -6, 3.4, 5, 0);
    // arms, and a bushy brow
    for (const [fill, grow] of [["#000", 1.2], [ink(1), 0]] as const) {
      block(c, fill, side * 25 - 5.5 - grow, -6.5 - grow, 11 + grow * 2, 3 + grow * 2, 0);
      c.fillStyle = fill;
      c.beginPath();
      c.ellipse(side * 12, -17.5, 8.5 + grow, 2.6 + grow, side * 0.16, 0, TAU);
      c.fill();
    }
  }
  block(c, "#000", -5, -6.5, 10, 5, 0);
  block(c, ink(1), -4, -5.5, 8, 2.6, 0);
  // the moustache, curled up at the ends so nobody takes it for a mouth
  for (const [fill, grow] of [["#000", 1.4], [hot(1), 0]] as const)
    for (const side of [-1, 1]) {
      c.fillStyle = fill;
      c.beginPath();
      c.moveTo(0, 8.5 - grow);
      c.bezierCurveTo(side * 6, 5.5 - grow, side * 12, 11 - grow, side * 17, 10.5 - grow);
      c.bezierCurveTo(side * 20, 10, side * 21, 7, side * (18 - grow), 5.5 - grow);
      c.bezierCurveTo(side * (25 + grow), 2 - grow, side * (30 + grow), 14 + grow, side * 18, 17 + grow);
      c.bezierCurveTo(side * 10, 19 + grow, side * 4, 17 + grow, 0, 13 + grow);
      c.fill();
    }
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

/** Four ways to the same place, and the one you take. */
const forward: Still = (c, w, h) => {
  wall(c, w, h);
  const u = Math.min(h / 44, w / 75);
  c.setTransform(u, 0, 0, u, w / 2, h / 2);
  c.lineJoin = "round";
  const way = (fill: string, points: [number, number][]) => {
    for (const [wide, colour] of [[5, "#000"], [2.2, fill]] as const) {
      c.strokeStyle = colour;
      c.lineWidth = wide;
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    }
  };
  way(ink(1), [[-28, 6], [-18, -15], [6, -15], [20, 6]]);
  way(ink(1), [[-28, 6], [-14, 17], [8, 17], [20, 6]]);
  way(ink(0.7), [[-28, 6], [-10, 8], [6, 8], [20, 6]]);
  way(hot(1), [[-28, 6], [-14, -4], [4, -4], [20, 6]]);
  const spot = (x: number, y: number, r: number, fill: string) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  };
  spot(-28, 6, 5.5, "#000");
  spot(-28, 6, 4, ink(1));
  // the pin
  for (const [grow, fill] of [[1.6, "#000"], [0, hot(1)]] as const) {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(20, -8, 8.5 + grow, Math.PI * 0.86, Math.PI * 0.14);
    c.lineTo(20, 7 + grow);
    c.fill();
  }
  spot(20, -8, 3.4, "#000");
  c.resetTransform();
};

/** A trail across the globe. */
const beaver: Still = (c, w, h) => {
  wall(c, w, h);
  const u = Math.min(h / 44, w / 75);
  c.setTransform(u, 0, 0, u, w / 2, h / 2);
  const r = 19;
  c.fillStyle = "#000";
  c.beginPath();
  c.arc(0, 0, r + 2.5, 0, TAU);
  c.fill();
  // round the back: the lines of the map, thin and even
  c.strokeStyle = ink(0.62);
  c.lineWidth = 1.2;
  c.beginPath();
  c.ellipse(0, 0, r * 0.5, r, 0, 0, TAU);
  c.moveTo(0, -r);
  c.lineTo(0, r);
  for (const at of [-9.5, 0, 9.5]) {
    const half = Math.sqrt(r * r - at * at);
    c.moveTo(-half, at);
    c.lineTo(half, at);
  }
  c.stroke();
  c.strokeStyle = ink(1);
  c.lineWidth = 2.6;
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.stroke();
  const stops: [number, number][] = [[-12, 4], [-5, -6], [4, 1], [12, -8]];
  for (const [wide, colour] of [[5, "#000"], [2.2, hot(1)]] as const) {
    c.strokeStyle = colour;
    c.lineWidth = wide;
    c.beginPath();
    stops.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
    c.stroke();
  }
  for (const [a, b] of stops) {
    c.fillStyle = hot(1);
    c.fillRect(a - 2.2, b - 2.2, 4.4, 4.4);
  }
  c.resetTransform();
};

/** A few blocks of the city, with one app awake. */
const underground: Still = (c, w, h) => {
  wall(c, w, h);
  const towers = [[0.02, 0.15, 0.4], [0.18, 0.14, 0.66], [0.33, 0.16, 0.5], [0.5, 0.17, 0.86], [0.68, 0.13, 0.58], [0.82, 0.16, 0.36]];
  towers.forEach(([at, wide, tall], i) => {
    const x = Math.round(at * w);
    const across = Math.round(wide * w);
    const top = Math.round(h - 3 - tall * (h - 6));
    const awake = i === 3;
    c.fillStyle = "#000";
    c.fillRect(x - 1, top - 1, across + 2, h);
    const g = c.createLinearGradient(0, top, 0, h);
    g.addColorStop(0, awake ? hot(1) : ink(1));
    g.addColorStop(1, awake ? hot(0.7) : ink(0.3));
    c.fillStyle = g;
    c.fillRect(x, top, across, h);
    c.fillStyle = "#000";
    for (let y = top + 3; y < h - 4; y += 4) for (let a = x + 2; a < x + across - 2; a += 3) c.fillRect(a, y, 1, 2);
  });
};

/** The whole game on one chip. */
const fpga: Still = (c, w, h) => {
  wall(c, w, h);
  const side = Math.round(Math.min(h - 12, w * 0.5));
  const [x, y] = [Math.round((w - side) / 2), Math.round((h - side) / 2)];
  c.fillStyle = "#000";
  c.fillRect(x - 5, y - 5, side + 10, side + 10);
  c.fillStyle = ink(0.85);
  for (let i = 2; i < side - 2; i += 4) {
    c.fillRect(x + i, y - 4, 2, side + 8);
    c.fillRect(x - 4, y + i, side + 8, 2);
  }
  c.fillStyle = "#000";
  c.fillRect(x - 1, y - 1, side + 2, side + 2);
  c.fillStyle = ink(1);
  c.fillRect(x, y, side, side);
  c.fillStyle = "#000";
  c.fillRect(x + 3, y + 3, side - 6, side - 6);
  const bars = [0.35, 0.6, 0.45, 0.9];
  const step = (side - 8) / bars.length;
  bars.forEach((v, i) => {
    const tall = Math.round(v * (side - 11));
    c.fillStyle = i === 3 ? hot(1) : ink(0.9);
    c.fillRect(Math.round(x + 5 + i * step), y + side - 5 - tall, Math.max(2, Math.round(step) - 2), tall);
  });
};

export const stills: Record<StillName, Still> = { uncle, aortic, polymolt, sinatra, forward, beaver, underground, fpga };
