// One page turning into another. Everything on the screen is read as dots, and the same dots go to where the next page
// needs them: the picture someone clicked grows into the big one, its name becomes the title, and what is the same in
// both stays put. The page underneath is ready and clickable the whole time.
import { PX } from "./dither";
import { build } from "./gl";
import { snapshot } from "./snapshot";

type Box = { left: number; top: number; width: number; height: number };
type Shot = { data: Uint8ClampedArray; w: number; h: number };
/** Two boxes, before and after, that are the same thing to the person looking. */
export type Pair = [Box, Box];

const TRIP = 0.42; // seconds a dot is on its way
const SPREAD = 0.14; // the dots furthest from the click leave this much later
const LONG = TRIP + SPREAD;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec2 home; layout(location=1) in vec2 goal; layout(location=2) in vec4 before; layout(location=3) in vec4 after;
uniform vec2 size, from; uniform float t, far;
out vec3 colour;
void main(){
  float luck = before.a, whole = after.a; // whole: part of a picture that moves as one
  float wait = whole > .5 ? 0. : min(1., length(home-from)/far)*${(SPREAD * 0.75).toFixed(3)} + luck*${(SPREAD * 0.25).toFixed(3)};
  float k = clamp((t-wait)/${TRIP.toFixed(3)}, 0., 1.);
  float e = k < .5 ? 4.*k*k*k : 1.-pow(-2.*k+2., 3.)*.5;
  vec2 way = goal-home; float long_ = length(way);
  vec2 bend = vec2(-way.y, way.x)*(luck-.5)*.16*(1.-whole) + vec2(0., -.06*long_)*(1.-whole);
  vec2 p = home + way*e + bend*sin(e*3.14159);
  float big = whole > .5 ? 1. + step(.001,k) : 1. + step(.86, luck)*step(.05,k)*step(k,.9)*step(4.,long_);
  p = floor(p)+.5+(big > 1.5 ? .5 : 0.);
  colour = mix(before.rgb, after.rgb, step(whole > .5 ? .74+luck*.22 : .3+luck*.4, e)); // a picture arrives before it changes
  gl_Position = vec4(p.x/size.x*2.-1., 1.-p.y/size.y*2., 0., 1.);
  gl_PointSize = k >= 1. ? 1. : big;
}`;
const FRAG = `#version 300 es
precision mediump float; in vec3 colour; out vec4 o; void main(){ o = vec4(colour,1.); }`;

let made: { canvas: HTMLCanvasElement; gl: WebGL2RenderingContext; dots: ReturnType<typeof build>; buffers: WebGLBuffer[] } | null | undefined;
/** Null when this browser can't, and then pages change the plain way. */
function stage() {
  if (made !== undefined) return made;
  made = null;
  const canvas = document.createElement("canvas");
  canvas.className = "morph";
  canvas.ariaHidden = "true";
  if (!canvas.showPopover) return made;
  canvas.popover = "manual"; // so it can lie over an open dialog too
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, depth: false });
  if (!gl) return made;
  try {
    const dots = build(gl, VERT, FRAG);
    document.body.append(canvas);
    made = { canvas, gl, dots, buffers: Array.from({ length: 4 }, () => gl.createBuffer()) };
  } catch {
    made = null;
  }
  return made;
}

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export const ready = () => !calm() && stage() !== null;

/** The graphics card takes a moment the first time, so that happens before anyone clicks. */
export function warm() {
  const on = !calm() && stage();
  if (!on) return;
  on.gl.useProgram(on.dots.program);
  on.gl.drawArrays(on.gl.POINTS, 0, 1);
  on.gl.finish();
}

export function capture(roots: Iterable<Element>): Shot | null {
  const [w, h] = [Math.ceil(innerWidth / PX), Math.ceil(innerHeight / PX)];
  const data = snapshot([...roots], w, h);
  return data && { data, w, h };
}

let still: HTMLCanvasElement | undefined;
/** Keeps a picture of the last page up while the next one gets ready, so there is never an empty moment. */
export function hold(shot: Shot) {
  end();
  const canvas = (still ??= document.createElement("canvas"));
  canvas.className = "morph";
  canvas.ariaHidden = "true";
  canvas.popover = "manual";
  canvas.width = shot.w;
  canvas.height = shot.h;
  canvas.style.width = `${shot.w * PX}px`;
  canvas.style.height = `${shot.h * PX}px`;
  canvas.getContext("2d")?.putImageData(new ImageData(new Uint8ClampedArray(shot.data), shot.w, shot.h), 0, 0);
  if (!canvas.isConnected) document.body.append(canvas);
  if (!canvas.matches(":popover-open")) canvas.showPopover();
}
export const release = () => {
  if (still?.matches(":popover-open")) still.hidePopover();
};

let end = () => {};
/** Finishes at once whatever is on its way. */
export const settle = () => end();

/** Sends the dots of `a` to `b`. The page should be hidden before this and shown again in `done`. */
export function morph(a: Shot, b: Shot, at: { x: number; y: number }, pairs: Pair[], done: () => void, under = 0) {
  end();
  const on = stage();
  if (!on || a.w !== b.w || a.h !== b.h) {
    release();
    return done();
  }
  const { canvas, gl, dots, buffers } = on;
  const { w, h } = a;
  const lit = (shot: Shot, p: number) => shot.data[p * 4 + 3] > 110;
  const taken = new Uint8Array(w * h); // 1: its dot before is spoken for, 2: its dot after is
  const [home, goal]: number[][] = [[], []];
  const whole: number[] = [];
  const add = (from: number, to: number, one = 0) => (home.push(from), goal.push(to), whole.push(one));

  // what the person clicked, and what it turns into. It has a dot for every dot of the bigger of the two, and goes on top
  const top: [number, number][] = [];
  for (const [one, two] of pairs) {
    const [f, g] = [one, two].map((box) => ({ x: Math.round(box.left / PX), y: Math.round(box.top / PX), w: Math.round(box.width / PX), h: Math.round(box.height / PX) }));
    if (Math.min(f.w, f.h, g.w, g.h) < 1) continue;
    const mark = (box: typeof f, bit: number) => {
      for (let y = Math.max(0, box.y); y < Math.min(h, box.y + box.h); y++) for (let x = Math.max(0, box.x); x < Math.min(w, box.x + box.w); x++) taken[y * w + x] |= bit;
    };
    mark(f, 1);
    mark(g, 2);
    const grows = g.w * g.h >= f.w * f.h;
    const [big, small] = grows ? [g, f] : [f, g];
    for (let y = 0; y < big.h; y++)
      for (let x = 0; x < big.w; x++) {
        const [px, py] = [big.x + x, big.y + y];
        const [qx, qy] = [small.x + Math.floor((x / big.w) * small.w), small.y + Math.floor((y / big.h) * small.h)];
        if (Math.min(px, py, qx, qy) < 0 || Math.max(px, qx) >= w || Math.max(py, qy) >= h) continue;
        const [p, q] = [py * w + px, qy * w + qx];
        const [from, to] = grows ? [q, p] : [p, q];
        if (lit(a, from) || lit(b, to)) top.push([from, to]);
      }
  }
  const same = (p: number) => Math.abs(a.data[p * 4] - b.data[p * 4]) + Math.abs(a.data[p * 4 + 1] - b.data[p * 4 + 1]) < 60;
  const [olds, news]: number[][] = [[], []];
  // the rest go strip by strip and from left to right, so nothing travels further than it has to
  const strip = 14;
  for (let line = 0; line < h; line += strip)
    for (let x = 0; x < w; x++)
      for (let y = line; y < Math.min(h, line + strip); y++) {
        const p = y * w + x;
        const [was, is] = [!(taken[p] & 1) && lit(a, p), !(taken[p] & 2) && lit(b, p)];
        if (was && is && same(p)) add(p, p);
        else {
          if (was) olds.push(p);
          if (is) news.push(p);
        }
      }
  const rest = Math.max(olds.length, news.length);
  for (let i = 0; i < rest; i++) {
    const from = olds.length ? olds[Math.floor((i * olds.length) / rest)] : news[i];
    add(from, news.length ? news[Math.floor((i * news.length) / rest)] : from);
  }

  for (const [from, to] of top) add(from, to, 1);

  const n = home.length;
  const [start, stop] = [new Float32Array(n * 2), new Float32Array(n * 2)];
  const [before, after] = [new Uint8Array(n * 4), new Uint8Array(n * 4)];
  for (let i = 0; i < n; i++) {
    const [p, q] = [home[i], goal[i]];
    start[i * 2] = p % w;
    start[i * 2 + 1] = Math.floor(p / w);
    stop[i * 2] = q % w;
    stop[i * 2 + 1] = Math.floor(q / w);
    const [first, last] = [lit(a, p) ? a : b, lit(b, q) ? b : a];
    const [i1, i2] = [(first === a ? p : q) * 4, (last === b ? q : p) * 4];
    for (let c = 0; c < 3; c++) {
      before[i * 4 + c] = first.data[i1 + c];
      after[i * 4 + c] = last.data[i2 + c];
    }
    before[i * 4 + 3] = Math.random() * 255;
    after[i * 4 + 3] = whole[i] * 255;
  }
  canvas.width = w;
  canvas.height = h;
  canvas.style.clipPath = under ? `inset(${under}px 0 0)` : ""; // the menu stays in front
  canvas.style.width = `${w * PX}px`;
  canvas.style.height = `${h * PX}px`;
  gl.viewport(0, 0, w, h);
  gl.useProgram(dots.program);
  [start, stop, before, after].forEach((data, i) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[i]);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STREAM_DRAW);
    gl.enableVertexAttribArray(i);
    if (data instanceof Float32Array) gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 0, 0);
    else gl.vertexAttribPointer(i, 4, gl.UNSIGNED_BYTE, true, 0, 0);
  });
  gl.uniform2f(dots.at("size"), w, h);
  gl.uniform2f(dots.at("from"), at.x / PX, at.y / PX);
  gl.uniform1f(dots.at("far"), Math.hypot(w, h) * 0.6);

  let frame = 0;
  let t = 0;
  let last = 0;
  const draw = (now: number) => {
    if (last) t += Math.min(0.04, Math.max(0, now - last) / 1000);
    last = now;
    if (t >= LONG) return end();
    gl.uniform1f(dots.at("t"), t);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, n);
    frame = requestAnimationFrame(draw);
  };
  end = () => {
    end = () => {};
    cancelAnimationFrame(frame);
    done();
    if (canvas.matches(":popover-open")) canvas.hidePopover();
  };
  canvas.showPopover();
  draw(performance.now());
  release();
}
