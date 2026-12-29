// The way in: out of the players' tunnel, into a dark arena where the crowd's wristbands spell a name, and up over the
// court behind the page. All of it is 3D, printed in the same 2px dots as every picture on the page. Units are feet, z
// is up, centre court is 0, 0. Red channel = ink, green channel = accent, like the scenes.
import { courtScale, LINES, MARKS, STROKES, upright } from "./court";
import { PX } from "./dither";
import { build, GRID_GL } from "./gl";
import { bulbs } from "./led";
import { POSES } from "./walk";

type P3 = [number, number, number];
type Keys = [number, number][];
export type Ball = { x: number; y: number; r: number; spin: number };
/** The part of the page that is already lit: a circle, in CSS pixels. */
export type Lit = { x: number; y: number; r: number; fade: number };

const SEGS = 96;
const END = 150; // how high the camera stops above the court, where the lines match the page background
const TAU = Math.PI * 2;
const MOUTH = -45.5; // where the tunnel meets the court
const DOOR = 7.5; // half as wide as the tunnel

// Two shots, in seconds.
const OUT = 1.2; // he's out of the tunnel, and it goes dark
const NAME = 1.55; // the wristbands come on
const LIFT = 2.2; // the ball goes up over his head
const THROW = 2.38;
const CUT = 2.62; // from the roof now
export const HIT = 3; // it reaches centre court, and the lights come on
export const FLIGHT = 4.5; // it lands on the page
export const OPEN = 4.52; // and its light spreads out over the page

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
/** A smooth line through [time, value] points. */
const track = (keys: Keys, t: number) => {
  const n = keys.length - 1;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n][0]) return keys[n][1];
  const i = keys.findIndex(([at]) => at > t) - 1;
  const slope = (j: number) => (j <= 0 || j >= n ? 0 : (keys[j + 1][1] - keys[j - 1][1]) / (keys[j + 1][0] - keys[j - 1][0]));
  const [[t0, a], [t1, b]] = [keys[i], keys[i + 1]];
  const d = t1 - t0;
  const k = (t - t0) / d;
  return a * (2 * k ** 3 - 3 * k ** 2 + 1) + slope(i) * d * (k ** 3 - 2 * k ** 2 + k) + b * (3 * k ** 2 - 2 * k ** 3) + slope(i + 1) * d * (k ** 3 - k ** 2);
};

/** A rounded rectangle: arenas aren't quite ovals. */
const oval = (rx: number, ry: number, z: number, a: number): P3 => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return [Math.sign(c) * Math.abs(c) ** 0.72 * rx, Math.sign(s) * Math.abs(s) ** 0.72 * ry, z];
};

const KIND = { court: 0, seat: 1, wall: 2, band: 3, roof: 4, side: 5, top: 6, floor: 7, light: 8 };
const LOWER: [P3, P3, number] = [[58, 36, 3], [90, 65, 24], 10]; // first row, last row, how many
const UPPER: [P3, P3, number] = [[92, 67, 31], [124, 94, 62], 11];

/** Nine numbers a corner: place, which way it faces, where on its own surface, and what it is. */
const mesh = () => {
  const out: number[] = [];
  const quad = (kind: number, at: P3[], face: P3, uv: [number, number][]) => {
    for (const i of [0, 1, 2, 0, 2, 3]) out.push(...at[i], ...face, ...uv[i], kind);
  };
  const square: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
  quad(KIND.court, [[-60, -38, 0], [60, -38, 0], [60, 38, 0], [-60, 38, 0]], [0, 0, 1], square);
  const strip = (kind: number, a: P3, b: P3, rows = 1) => {
    for (let i = 0; i < SEGS; i++) {
      const [p, q] = [(i / SEGS) * TAU, ((i + 1) / SEGS) * TAU];
      const m = (p + q) / 2;
      quad(kind, [oval(...a, p), oval(...a, q), oval(...b, q), oval(...b, p)], [-Math.cos(m), -Math.sin(m), 0], [[i, 0], [i + 1, 0], [i + 1, rows], [i, rows]]);
    }
  };
  strip(KIND.wall, [58, 36, 0], LOWER[0]);
  strip(KIND.seat, LOWER[0], LOWER[1], LOWER[2]);
  strip(KIND.band, [90, 65, 24], [90, 65, 31]);
  strip(KIND.seat, UPPER[0], UPPER[1], UPPER[2]);
  strip(KIND.wall, [124, 94, 62], [124, 94, 70]);
  strip(KIND.roof, [122, 92, 70], [142, 112, 70]);

  // the tunnel, then the light at the end of it
  const [far, high] = [-96, 11];
  for (const s of [-1, 1]) quad(KIND.side, [[DOOR * s, far, 0], [DOOR * s, MOUTH, 0], [DOOR * s, MOUTH, high], [DOOR * s, far, high]], [-s, 0, 0], square);
  quad(KIND.top, [[-DOOR, far, high], [DOOR, far, high], [DOOR, MOUTH, high], [-DOOR, MOUTH, high]], [0, 0, -1], square);
  quad(KIND.floor, [[-DOOR, far, 0], [DOOR, far, 0], [DOOR, -36, 0], [-DOOR, -36, 0]], [0, 0, 1], square);
  quad(KIND.light, [[-DOOR, MOUTH, 0], [DOOR, MOUTH, 0], [DOOR, MOUTH, high], [-DOOR, MOUTH, high]], [0, -1, 0], square);
  return new Float32Array(out);
};

const inDoor = ([x, y, z]: P3) => Math.abs(x) < DOOR + 1.5 && y < 0 && z < 13;

/** Everyone in the stands: where they sit, and a number that makes each one different. */
const crowd = () => {
  const out: number[] = [];
  let n = 0;
  for (const [a, b, rows] of [LOWER, UPPER])
    for (let r = 0; r < rows; r++) {
      const k = (r + 0.5) / rows;
      const [rx, ry, z] = [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
      let along = 0;
      let last = oval(rx, ry, z, 0);
      for (let i = 1; i <= 1440; i++) {
        const p = oval(rx, ry, z, (i / 1440) * TAU);
        along += Math.hypot(p[0] - last[0], p[1] - last[1]);
        last = p;
        if (along < 2.7) continue;
        along = 0;
        n++;
        const aisle = ((i / 1440) * SEGS) % 8;
        if (aisle < 0.55 || aisle > 7.45 || rnd(n) < 0.07 || inDoor(p)) continue;
        out.push(p[0] + rnd(n + 0.3) - 0.5, p[1] + rnd(n + 0.6) - 0.5, z, rnd(n + 0.9));
      }
    }
  return new Float32Array(out);
};

/** The wristbands across from the tunnel, close enough together to write with. */
const ROWS = 30;
const bands = () => {
  const out: number[] = [];
  for (let r = 0; r < ROWS; r++) {
    const k = (r + 0.5) / ROWS;
    const [rx, ry, z] = [mix(UPPER[0][0], UPPER[1][0], k), mix(UPPER[0][1], UPPER[1][1], k), mix(UPPER[0][2], UPPER[1][2], k)];
    for (let x = -88; x <= 88; x += 0.85) {
      const s = Math.abs(x / rx) ** (1 / 0.72);
      if (s >= 1) continue;
      out.push(x, Math.sqrt(1 - s * s) ** 0.72 * ry - 1, z + 2.4, rnd(out.length * 0.37 + 3));
    }
  }
  return new Float32Array(out);
};

const VIEW = `uniform vec3 eye, right, up, ahead; uniform vec2 lens;
vec4 see(vec3 p){ vec3 d = p - eye; float z = dot(d, ahead); return vec4(dot(d, right) * lens.x, dot(d, up) * lens.y, z * 1.002 - 1.001, z); }
uniform float ring, dark, time;
float lit(float feet){ return mix(dark, 1., ring > 0. ? smoothstep(0., 1., (ring - feet) / 18.) : 0.); }
float flash(float feet){ return ring > 0. ? max(0., 1. - abs(ring - feet) / 15.) : 0.; }`;

const WORLD_VERT = `${VIEW}
layout(location=0) in vec3 at; layout(location=1) in vec3 face; layout(location=2) in vec2 uv; layout(location=3) in float kind;
out vec3 where, way; out vec2 on; flat out int what;
void main(){ where = at; way = face; on = uv; what = int(kind + .5); gl_Position = see(at); }`;

const WORLD_FRAG = `${VIEW}
in vec3 where, way; in vec2 on; flat in int what; out vec4 dot_;
uniform sampler2D lines; uniform float land, tunnel, named; uniform vec2 him;
void main(){
  float feet = length(where.xy), l = lit(feet), f = flash(feet);
  float ink = 0., hot = 0., near = ${MOUTH.toFixed(1)} - where.y;
  bool door = abs(where.x) < ${(DOOR + 0.2).toFixed(1)} && where.y < 0. && where.z < 11.;
  if (what == ${KIND.court}) {
    vec4 t = texture(lines, vec2(where.x / 128. + .5, where.y / 80. + .5));
    float drawn = smoothstep(ring, ring - 3., feet) * step(.01, ring), glow = 1. - land;
    vec2 a = abs(where.xy);
    ink = (a.x < 54. && a.y < 32. ? .13 : .04) * glow * l + t.r * max(drawn, (1. - tunnel) * .1 * step(ring, 0.));
    ink += glow * l * (.1 * exp(-feet / 26.) + .035 * step(.5, fract(where.y / 4.)));
    if (a.x > 28. && a.x < 47. && a.y < 8.) { hot = .5 * glow * l; ink *= t.r * drawn > .3 ? 1. : 0.; }
    if (ring > 0. && abs(ring - feet) < 1.3) hot = 1.;
    // the spotlight on him
    float pool = length((where.xy - him) / vec2(1., .8));
    ink += (1. - tunnel) * (1. - l) * (.8 * smoothstep(5.6, 4.8, pool) + .2 * exp(-pool * .1));
  } else if (what == ${KIND.seat}) {
    if (door) discard;
    float aisle = fract(on.x / 8.); aisle = step(.94, aisle) + step(aisle, .06);
    ink = aisle > 0. ? .26 * l * step(.45, fract(on.y)) : (.02 + .07 * step(.6, fract(on.y))) * l;
    ink += f * .3;
  } else if (what == ${KIND.band}) {
    // two lines of light round the arena
    float line = step(.8, on.y) + step(on.y, .2);
    hot = line * max(named, max(l - .1, f)); ink = .02;
  } else if (what == ${KIND.roof}) ink = .1 * l;
  else if (what == ${KIND.wall}) { if (door) discard; ink = .12 * l + f * .4; }
  else if (what == ${KIND.light}) { if (tunnel < .5) discard; ink = 1.; }
  else {
    // the tunnel only has the light at its end, and a strip overhead every few feet
    float fall = exp(-near * .075) * tunnel;
    float rib = fract((where.y + 96.) / 9.);
    if (what == ${KIND.side}) {
      // painted blocks
      float row = where.z / 1.4, brick = fract(where.y / 3. + .5 * step(.5, fract(row * .5)));
      ink = fall * (fract(row) < .1 || brick < .04 ? .3 : .62);
      if (rib < .07) ink = .02;
      if (where.z > 4.9 && where.z < 5.7) { hot = .28 + fall * .8; ink = 0.; }
      ink *= smoothstep(-.2, 1.2, where.z);
    } else if (what == ${KIND.top}) {
      ink = fall * .3;
      if (rib > .42 && rib < .58 && abs(where.x) < 4.6) ink = 1.;
    } else {
      float beam = exp(-abs(where.x) * .28);
      ink = fall * (.32 + 1.1 * beam) + .16 * step(.42, rib) * step(rib, .58) * step(abs(where.x), 5.);
    }
    if (tunnel < .5) { float pool = length((where.xy - him) / vec2(1., .8)); hot = 0.; ink = what == ${KIND.floor} ? .8 * smoothstep(5.6, 4.8, pool) + .2 * exp(-pool * .1) : 0.; }
  }
  dot_ = vec4(ink, hot, 0, 1);
}`;

const CROWD_VERT = `${VIEW}
layout(location=0) in vec2 corner; layout(location=1) in vec4 who; uniform float speed;
out vec2 on; flat out vec2 tone; flat out float arms;
void main(){
  float feet = length(who.xy), age = (ring - feet) / speed;
  float up_ = ring > 0. && age > 0. ? abs(sin(age * 8. + who.w * 2.5)) * exp(-age * .9) : 0.;
  arms = step(.18, up_);
  vec3 p = who.xyz + vec3(0, 0, up_ * 2.6) + right * corner.x * 1.7 + up * (corner.y + .9) * 2.1;
  float l = lit(feet), f = flash(feet), shirt = fract(who.w * 7.3);
  tone = shirt < .2 ? vec2(0, (.5 + .5 * l) * l + f) : vec2((.3 + .7 * fract(who.w * 3.7)) * l + f * .8, 0);
  on = corner; gl_Position = see(p);
}`;

const CROWD_FRAG = `in vec2 on; flat in vec2 tone; flat in float arms; out vec4 dot_;
void main(){
  float head = length((on - vec2(0, .42)) * vec2(1., 1.1));
  bool body = abs(on.x) < .62 && on.y < .02;
  bool hands = arms > 0. && abs(abs(on.x) - .78) < .2 && on.y > -.35;
  if (head > .38 && !body && !hands) discard;
  dot_ = vec4(tone * (head < .38 ? 1.15 : .85), 0, 1);
}`;

/** One wristband each: a phone-sized light in the dark, until they all write the name together. */
const BAND_VERT = `${VIEW}
layout(location=0) in vec2 corner; layout(location=1) in vec4 who;
uniform sampler2D words; uniform vec2 cell; uniform float close_, wide, named, cells, tunnel;
flat out vec2 tone;
void main(){
  vec3 at = who.xyz + (close_ > .5 ? vec3(0) : vec3(0, 0, 2.8));
  bool screen = at.y > 0. && at.z > 31. && abs(at.x) < 90.;
  float blink = step(.62, fract(who.w * 9.7)) * step(.1, sin(time * (3. + 9. * who.w) + who.w * 60.));
  float size = .34, on_ = 0.;
  if (close_ > .5) {
    vec2 g = vec2(at.x, at.z - 4.4) / (at.y + 43.);
    g = vec2(g.x / cell.x + wide * .5, (g.y - .286) / cell.y);
    ivec2 c = ivec2(floor(g));
    bool in_ = c.x >= 0 && c.x < int(wide) && c.y >= 0 && c.y < 7 && texelFetch(words, ivec2(c.x, 6 - c.y), 0).r > .5;
    // it comes on from the middle out, each one a hair late
    float late = abs(at.x) / 85. * .25 + who.w * .05;
    float age = time - ${NAME.toFixed(2)} - late;
    on_ = in_ && age > 0. ? 1. : 0.;
    tone = age < .13 ? vec2(1.2, 0) : vec2(0, 1.);
    size = .36 + .3 * smoothstep(.25, 0., age);
    if (!in_ || age < 0.) { on_ = blink * (1. - named) * step(who.w, .3); tone = vec2(1, 0); size = .34; }
  } else {
    on_ = blink * (screen ? 0. : 1.); tone = vec2(.9, 0);
  }
  on_ *= (1. - tunnel) * (ring > 0. ? step(ring, length(at.xy)) : 1.);
  // never smaller than a dot
  vec4 p = see(at);
  vec2 half_ = max(vec2(size) * lens, cells * vec2(p.w));
  p.xy += corner * half_;
  gl_Position = on_ > .5 ? p : vec4(0, 0, 9, 1);
}`;
const BAND_FRAG = `flat in vec2 tone; out vec4 dot_; void main(){ dot_ = vec4(tone, 0, 1); }`;

/** Him. A flat picture that always faces the camera. */
const HIM_VERT = `${VIEW}
uniform vec2 him; uniform float pose; out vec2 on;
void main(){
  vec2 c = vec2(float[6](-1., 1., 1., -1., 1., -1.)[gl_VertexID], float[6](0., 0., 1., 0., 1., 1.)[gl_VertexID]);
  on = vec2((pose + c.x * .5 + .5) / ${POSES}., 1. - c.y);
  gl_Position = see(vec3(him, 0) + vec3(right.xy, 0) * c.x * 2.4 + vec3(0, 0, c.y * 8.4));
}`;
const HIM_FRAG = `in vec2 on; uniform sampler2D art; uniform float gain; out vec4 dot_;
void main(){
  vec4 t = texture(art, on);
  if (t.a < .5) discard;
  dot_ = vec4(t.r > .9 ? 1. : t.r * gain, t.g > .02 ? t.g * 1.05 + .02 : 0., 0, 1);
}`;

/** Two follow spots from the roof. */
const BEAM_VERT = `${VIEW}
uniform vec2 him; out vec2 on;
void main(){
  vec2 c = vec2(float[6](0., 1., 1., 0., 1., 0.)[gl_VertexID], float[6](-1., -1., 1., -1., 1., 1.)[gl_VertexID]);
  float s = gl_InstanceID == 0 ? -1. : 1.;
  vec3 from = vec3(s * 66., 64., 92.), to = vec3(him, 0.), way = normalize(to - from);
  vec3 wide = normalize(cross(way, ahead));
  on = c; gl_Position = see(mix(from, to, c.x) + wide * c.y * mix(.6, 2.4, c.x));
}`;
const BEAM_FRAG = `in vec2 on; uniform float bright; out vec4 dot_;
void main(){ dot_ = vec4(bright * mix(.4, .13, on.x) * smoothstep(1., .5, abs(on.y)), 0, 0, 1); }`;

const PRINT_VERT = `void main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0, 1); }`;
const PRINT_FRAG = `${GRID_GL}
uniform sampler2D scene; uniform vec2 size; uniform float land, shown, half_, roomy, bloom; uniform vec3 ink, hot, ground; uniform vec4 ball, light_;
out vec4 color;
void main(){
  ivec2 p = ivec2(int(gl_FragCoord.x), int(size.y) - 1 - int(gl_FragCoord.y));
  float edge = light_.z > 0. ? length(vec2(p) + .5 - light_.xy) - light_.z : 1e4;
  // the page's own ball, seams and all (ball.ts)
  vec2 q = (vec2(p) + .5 - ball.xy) / ball.z;
  if (ball.z > .5 && dot(q, q) < 1.) {
    float z = sqrt(1. - dot(q, q)), a = q.x * cos(ball.w) + q.y * sin(ball.w), b = q.y * cos(ball.w) - q.x * sin(ball.w);
    float m = a * .86 + z * .51, n = z * .86 - a * .51;
    float seam = min(min(abs(m), abs(b)), abs(length(vec2(n * .9, b)) - .62) * .9);
    float light = seam < .055 ? 0. : min(1., .26 + max(0., dot(vec3(q, z), vec3(-.5, -.62, .6))) * .95);
    color = vec4(light > grid(p) ? hot : ground, 1); return;
  }
  // what the ring has passed is the page itself, coming out of the dark just behind it
  if (abs(edge) < 1.5 && light_.w > grid(p)) { color = vec4(hot, 1); return; }
  if (edge < 0.) { color = vec4(ground, 1) * step(grid(p), 1. + edge / (18. + light_.z * .16)); return; }
  // it lands on the page background, which has a dot on every other spot
  bool wide = land > grid(p / 2 + 1);
  if (wide && (p.x % 2 != 0 || p.y % 2 != 0)) { color = vec4(ground, 1); return; }
  vec2 s = texelFetch(scene, ivec2(p.x, int(size.y) - 1 - p.y), 0).rg;
  // the light at the end of the tunnel takes over the picture
  float reach = length((vec2(p) - size * vec2(.5, .47)) / size.y);
  s.r += bloom * (1.7 - reach);
  float open_ = roomy > 0. ? clamp((abs(float(p.x) - size.x / 2.) - half_) / 75., 0., 1.) : .7;
  float seen = shown * mix(1., open_, land);
  if (max(s.r, s.g) * seen <= grid(wide ? p / 2 : p)) { color = vec4(ground, 1); return; }
  float alpha = mix(1., .2, land);
  color = vec4(mix(ground, s.g > s.r ? hot : ink, alpha), 1);
}`;

export type Look = { ink: number[]; hot: number[]; ground: number[]; half: number; roomy: boolean };

/** Where he is: jogging out, then standing in the light. */
const him = (t: number): [number, number] => [0, track([[0, -66.5], [0.6, -57], [OUT, -46], [1.75, -29], [2.2, -28]], t)];

/** Throws when the browser can't draw it; the page is then simply there. */
export const makeStadium = (canvas: HTMLCanvasElement, first: string, art: HTMLCanvasElement) => {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) throw new Error("no webgl2");
  const world = build(gl, WORLD_VERT, WORLD_FRAG);
  const people = build(gl, CROWD_VERT, CROWD_FRAG);
  const wrists = build(gl, BAND_VERT, BAND_FRAG);
  const person = build(gl, HIM_VERT, HIM_FRAG);
  const spots = build(gl, BEAM_VERT, BEAM_FRAG);
  const print = build(gl, PRINT_VERT, PRINT_FRAG);
  const fill = (data: Float32Array, sizes: number[], each = 0, from = 0) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    const stride = sizes.reduce((a, b) => a + b) * 4;
    let offset = 0;
    sizes.forEach((n, i) => {
      gl.enableVertexAttribArray(from + i);
      gl.vertexAttribPointer(from + i, n, gl.FLOAT, false, stride, offset);
      gl.vertexAttribDivisor(from + i, each);
      offset += n * 4;
    });
  };
  const many = (data: Float32Array) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    fill(new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), [2]);
    fill(data, [4], 1, 1);
    return { vao, n: data.length / 4 };
  };
  const solid = gl.createVertexArray();
  gl.bindVertexArray(solid);
  const corners = mesh();
  fill(corners, [3, 3, 2, 1]);
  const stands = many(crowd());
  const writing = many(bands());
  const empty = gl.createVertexArray();

  const picture = (source: TexImageSource, smoothly: boolean) => {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if (smoothly) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, smoothly ? gl.LINEAR_MIPMAP_LINEAR : gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  };
  const jeff = picture(art, true);
  const { lit: letters, wide } = bulbs(first);
  const sign = document.createElement("canvas").getContext("2d");
  if (!sign) throw new Error("no canvas");
  [sign.canvas.width, sign.canvas.height] = [wide, 7];
  sign.fillStyle = "#f00";
  for (const [x, y] of letters) sign.fillRect(x, y, 1, 1);
  const words = picture(sign.canvas, false);

  const scene = gl.createTexture();
  const depth = gl.createRenderbuffer();
  const frame = gl.createFramebuffer();
  let lines: WebGLTexture | null = null;
  let [w, h, scale] = [0, 0, 1];

  /** The court's lines, as thick as the page background draws them at this size. */
  const paint = (thin: boolean) => {
    const pen = document.createElement("canvas").getContext("2d");
    if (!pen) return;
    [pen.canvas.width, pen.canvas.height] = [2048, 1280];
    pen.fillRect(0, 0, 2048, 1280);
    pen.setTransform(16, 0, 0, 16, 1024, 640);
    pen.lineJoin = "round";
    const draw = (paths: typeof LINES, width: number, bright: number) => {
      pen.strokeStyle = `rgb(255 0 0 / ${bright})`;
      pen.lineWidth = (width * 4) / scale;
      pen.beginPath();
      for (const points of paths) points.forEach(([x, y], i) => (i ? pen.lineTo(x, y) : pen.moveTo(x, y)));
      pen.stroke();
    };
    for (const [width, bright] of thin ? STROKES.slice(-1) : STROKES) draw(LINES, width, bright);
    draw(MARKS, 1.2, 0.6);
    gl.deleteTexture(lines);
    lines = picture(pen.canvas, true);
  };

  const size = (width: number, height: number, thin: boolean) => {
    [w, h] = [Math.ceil(width / PX), Math.ceil(height / PX)];
    [canvas.width, canvas.height] = [w, h];
    canvas.style.width = `${w * PX}px`;
    canvas.style.height = `${h * PX}px`;
    scale = courtScale(width, height);
    gl.bindTexture(gl.TEXTURE_2D, scene);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scene, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    paint(thin);
  };

  const axes = (pitch: number, turn: number) => {
    const [sp, cp, st, ct] = [Math.sin(pitch), Math.cos(pitch), Math.sin(turn), Math.cos(turn)];
    return { ahead: [-st * cp, ct * cp, -sp] as P3, right: [ct, st, 0] as P3, up: [-st * sp, ct * sp, cp] as P3 };
  };

  const camera = (t: number) => {
    const tall = upright(w, h);
    const last = (scale * END) / PX; // pixels per foot, one foot away, where it ends
    if (t >= CUT) {
      // from up by the roof, down over the court until it's flat
      const focal = last * track([[CUT, 0.54], [3.5, 0.57], [4.15, 1]], t);
      const far = track([[CUT, 160], [HIT, 146], [3.55, 130], [4.15, END]], t);
      const pitch = track([[CUT, 0.66], [HIT, 0.72], [3.5, 0.84], [4.1, Math.PI / 2]], t);
      const turn = track([[CUT, 0], [HIT, 0.1], [3.5, 0.24], [4.1, 0]], t) + (tall ? (Math.PI / 2) * smooth((t - 3.35) / 0.75) : 0);
      const lift = track([[CUT, 30], [HIT, 26], [3.55, 18], [4.1, 0]], t);
      const v = axes(pitch, turn);
      return { ...v, eye: [-v.ahead[0] * far, -v.ahead[1] * far, lift - v.ahead[2] * far] as P3, focal, tall };
    }
    // someone's holding this camera behind him: it bobs with his steps, and settles when he stops
    const steps = 1 - smooth((t - 1.3) / 0.6);
    const x = Math.sin(t * 4.1) * 0.22 * steps + Math.sin(t * 1.7) * 0.12;
    const y = track([[0, -75], [0.6, -66], [OUT, -56], [1.75, -44.6], [LIFT, -43.2], [CUT, -42.4]], t);
    const z = track([[0, 4.7], [OUT, 4.6], [1.75, 4.2], [CUT, 3.9]], t) + Math.abs(Math.sin(t * 8.2)) * 0.16 * steps;
    const pitch = track([[0, 0.02], [OUT, 0], [1.7, -0.14], [LIFT, -0.15], [CUT, -0.2]], t);
    return { ...axes(pitch, 0), eye: [x, y, z] as P3, focal: tall ? w * 1.32 : Math.min(w * 0.72, h * 1.3), tall };
  };

  /** Where a point is on screen, in CSS pixels, and how big a foot is there. */
  const spot = (t: number, p: P3) => {
    const { eye, right, up, ahead, focal } = camera(t);
    const by = (v: P3) => v[0] * (p[0] - eye[0]) + v[1] * (p[1] - eye[1]) + v[2] * (p[2] - eye[2]);
    const deep = Math.max(1, by(ahead));
    return { x: (w / 2 + (focal * by(right)) / deep) * PX, y: (h / 2 - (focal * by(up)) / deep) * PX, foot: (focal / deep) * PX, behind: by(ahead) < 1 };
  };

  const draw = (t: number, ball: Ball | null, look: Look, shown: number, light: Lit | null) => {
    const { eye, right, up, ahead, focal, tall } = camera(t);
    const speed = 135;
    const ring = t > HIT ? (t - HIT) * speed + 0.5 : 0;
    const land = smooth((t - 3.9) / 0.55);
    const tunnel = t < OUT ? 1 : 0;
    const named = smooth((t - NAME) / 0.2);
    const [hx, hy] = him(t);
    const view = ({ program, at }: typeof world) => {
      gl.useProgram(program);
      gl.uniform3fv(at("eye"), eye);
      gl.uniform3fv(at("right"), right);
      gl.uniform3fv(at("up"), up);
      gl.uniform3fv(at("ahead"), ahead);
      gl.uniform2f(at("lens"), (2 * focal) / w, (2 * focal) / h);
      gl.uniform1f(at("ring"), ring);
      gl.uniform1f(at("dark"), t < CUT ? 0.06 : 0.2);
      gl.uniform1f(at("time"), t);
      gl.uniform1f(at("tunnel"), tunnel);
      gl.uniform1f(at("named"), named * (1 - smooth((ring - 60) / 40)));
      gl.uniform2f(at("him"), hx, hy);
    };
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, w, h);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    view(world);
    gl.uniform1f(world.at("land"), land);
    gl.bindTexture(gl.TEXTURE_2D, lines);
    gl.bindVertexArray(solid);
    gl.drawArrays(gl.TRIANGLES, 0, corners.length / 9);
    if (!tunnel) {
      view(people);
      gl.uniform1f(people.at("speed"), speed);
      gl.bindVertexArray(stands.vao);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, stands.n);
      view(wrists);
      gl.bindTexture(gl.TEXTURE_2D, words);
      gl.uniform1f(wrists.at("wide"), wide);
      gl.uniform2f(wrists.at("cell"), tall ? 0.0158 : 0.0252, tall ? 0.0195 : 0.0215);
      gl.uniform1f(wrists.at("cells"), 0.9 / w);
      gl.uniform1f(wrists.at("close_"), 0);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, stands.n);
      gl.uniform1f(wrists.at("close_"), 1);
      gl.bindVertexArray(writing.vao);
      gl.depthFunc(gl.ALWAYS); // held up over everyone's heads
      gl.depthMask(false);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, writing.n);
      gl.depthMask(true);
      gl.depthFunc(gl.LESS);
    }
    gl.bindVertexArray(empty);
    if (t < 3.7) {
      view(person);
      gl.bindTexture(gl.TEXTURE_2D, jeff);
      const stride = Math.floor(t * 10.4) % 4;
      gl.uniform1f(person.at("pose"), t < 1.8 ? stride : t < LIFT ? 4 : t < THROW ? 5 : 6);
      gl.uniform1f(person.at("gain"), tunnel ? 1 : 1.35);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    if (!tunnel && !ring) {
      view(spots);
      gl.uniform1f(spots.at("bright"), smooth((t - 1.3) / 0.15));
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.depthMask(false);
      gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, 2);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(print.program);
    gl.bindTexture(gl.TEXTURE_2D, scene);
    gl.uniform2f(print.at("size"), w, h);
    gl.uniform1f(print.at("land"), land);
    gl.uniform1f(print.at("shown"), shown);
    gl.uniform1f(print.at("bloom"), t < OUT ? smooth((t - 0.8) / (OUT - 0.8)) ** 2 : 1.1 * (1 - clamp((t - OUT) / 0.2)) ** 2);
    gl.uniform1f(print.at("half_"), look.half / PX);
    gl.uniform1f(print.at("roomy"), look.roomy ? 1 : 0);
    gl.uniform3fv(print.at("ink"), look.ink);
    gl.uniform3fv(print.at("hot"), look.hot);
    gl.uniform3fv(print.at("ground"), look.ground);
    gl.uniform4f(print.at("ball"), (ball?.x ?? 0) / PX, (ball?.y ?? 0) / PX, (ball?.r ?? 0) / PX, ball?.spin ?? 0);
    gl.uniform4f(print.at("light_"), (light?.x ?? 0) / PX, (light?.y ?? 0) / PX, (light?.r ?? 0) / PX, light?.fade ?? 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** The ball: up out of his hands, then down onto the middle of the court. */
  const thrown = (t: number): Ball | null => {
    if (t < THROW) return null;
    const [x, y] = him(t);
    const k = clamp((t - CUT) / (HIT - CUT));
    const at = t < CUT ? spot(t, [x, y + 2, 9 + (t - THROW) * 42]) : spot(t, [0, 0, 5 + 130 * (1 - k ** 1.6)]);
    return at.behind ? null : { x: at.x, y: at.y, r: at.foot * (t < CUT ? 0.62 : 5), spin: t * 9 };
  };

  return { size, draw, spot, thrown };
};
