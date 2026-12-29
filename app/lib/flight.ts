// The fly-in: one long shot that follows a basketball through a night city, through the name, into the arena and down
// through the hoop. It ends straight above the court, exactly where the page's own background court is.
// The graphics card draws it small and in two channels, red for ink and green for orange, and a second pass prints that as
// the same 2px dots as every picture on the page.
import { BAYER, CELL, courtScale, isRoomy, LINES, MARKS, STROKES, upright } from "./court";
import { PX } from "./dither";
import { gap, KIND, SIGN, STRIDE, world } from "./world";

type P3 = [number, number, number];
type Spot = { x: number; y: number; r: number; spin: number };

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** The beats, in seconds. */
const NAME = 0.95; // the blocks start to gather
const HOOP = 4.97; // the ball drops through the rim
export const HIT = 5.33; // and hits the floor, which lights the place up
export const END = 6.6;
const LAND = 0.42; // the floor stays bright until this long before the end
const RIM = 41.75;

/** A smooth line through points in time that never overshoots one of them (monotone cubic). */
export function track(keys: [number, ...number[]][]) {
  const n = keys.length;
  const slope = (i: number, k: number) => (keys[i + 1][k] - keys[i][k]) / (keys[i + 1][0] - keys[i][0]);
  const tangent = (i: number, k: number) => {
    if (i === 0 || i === n - 1) return 0;
    const [a, b] = [slope(i - 1, k), slope(i, k)];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  return (t: number) => {
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const long = keys[i + 1][0] - keys[i][0];
    const s = clamp((t - keys[i][0]) / long);
    const [s2, s3] = [s * s, s * s * s];
    return keys[i].slice(1).map((from, j) => {
      const k = j + 1;
      return (2 * s3 - 3 * s2 + 1) * from + (s3 - 2 * s2 + s) * long * tangent(i, k) + (3 * s2 - 2 * s3) * keys[i + 1][k] + (s3 - s2) * long * tangent(i + 1, k);
    });
  };
}

const DEG = Math.PI / 180;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec3 at; layout(location=1) in vec3 face; layout(location=2) in vec2 uv; layout(location=3) in vec2 what;
uniform mat4 view; uniform vec3 side; uniform float t, name, swish;
out vec3 p; out vec2 v; flat out vec3 n; flat out float kind, seed;
float h(float x){ return fract(sin(x*127.1+311.7)*43758.5453); }
void main(){
  kind = what.x; seed = what.y; v = uv; n = face; p = at;
  if (kind == ${KIND.block}.) {
    // every block flies in from its own corner of the sky and snaps into the letter
    float k = clamp((name - seed*.55)/.45, 0., 1.);
    float left = pow(1.-k, 3.);
    p += (vec3(h(seed+1.), h(seed+2.), h(seed+3.)) - vec3(.5,.75,.35)) * vec3(900.,700.,500.) * left;
  }
  if (kind == ${KIND.net}. && swish > 0.) {
    float kick = exp(-swish*5.)*sin(swish*22.);
    float hoop = v.x*${RIM};
    p.xy = vec2(hoop,0.) + (p.xy-vec2(hoop,0.))*(1.+ (v.x>0. ? kick*.5*v.y : 0.));
    p.z += v.x>0. ? kick*.9*v.y : 0.;
  }
  if (kind == ${KIND.beam}.) {
    float a = face.x + sin(t*.7+seed*2.)*.7;
    vec3 dir = normalize(vec3(cos(a)*.45, sin(a)*.45, 1.));
    p += dir*uv.y*620. + side*uv.x*mix(3.,46.,uv.y);
  }
  gl_Position = view*vec4(p,1.);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 p; in vec2 v; flat in vec3 n; flat in float kind, seed;
uniform sampler2D court; uniform vec3 eye; uniform float t, ring, end, dark;
out vec4 o;
float h(vec2 x){ return fract(sin(dot(x,vec2(127.1,311.7)))*43758.5453); }
void main(){
  float ink = 0., hot = 0., away = distance(p, eye);
  float fog = exp(-away/820.);
  float feet = distance(p.xy, vec2(${RIM},0.));
  // the arena is dim until the light from the bounce reaches it, and brightest right where the ring passes
  float lit = ring > 0. ? smoothstep(0., 18., ring-feet) : 0.;
  float flash = ring > 0. ? max(0., 1.-abs(ring-feet)/9.) : 0.;
  float glow = 1.-end;
  if (kind == ${KIND.ground}.) {
    if (abs(p.x) < 131. && abs(p.y) < 99.) { o = vec4(0,0,0,1); return; }
    // street lamps along every avenue, traffic between them
    float x = mod(p.x+65., 130.)-65.;
    float row = floor((p.x+65.)/130.);
    vec2 q = vec2(abs(x)-17., mod(p.y,58.)-29.);
    hot = (exp(-dot(q,q)/50.) + .22*exp(-dot(q,q)/700.))*1.2;
    float way = x > 0. ? 1. : -1.;
    float y = p.y - way*t*150. + row*37.;
    vec2 c = vec2(abs(x)-7., mod(y,96.)-48.);
    if (h(vec2(floor(y/96.),row+way)) > .3) ink = exp(-(c.x*c.x/5.+c.y*c.y/26.))*1.2;
    fog = exp(-away/560.);
  } else if (kind == ${KIND.building}.) {
    if (n.z > .5) { vec2 e = min(v, 1.-v); ink = .5*step(min(e.x,e.y), .025); } // a lit edge round the roof
    else {
      float shade = .5 + .5*dot(n, normalize(vec3(.75,-.5,0.)));
      vec2 w = v/vec2(6.5,10.);
      vec2 cell = floor(w), f = fract(w);
      float blur = clamp(max(fwidth(w.x),fwidth(w.y))*1.5-.35, 0., 1.);
      float r = h(cell+seed*91.);
      float on = step(.46, r);
      float pane = step(.2,f.x)*step(f.x,.8)*step(.25,f.y)*step(f.y,.8);
      float power = mix(on*pane*(.35+r*.65), .16, blur)*(.55+.45*shade);
      ink = .07*shade*shade + power;
      if (h(cell*1.7+seed) > .9) { hot = power*1.3; ink *= .3; }
    }
    fog = exp(-away/620.);
  } else if (kind == ${KIND.tower}.) {
    float shade = max(0., dot(n, normalize(vec3(-.8,-.6,.1))));
    ink = .2+.7*shade;
    if (p.z > 354. && p.z < 386.) { hot = .95; ink = 0.; }
    if (p.z > 463.) { hot = .5+.5*sin(t*7.); ink = .4; }
    fog = exp(-away/1500.);
  } else if (kind == ${KIND.block}.) {
    vec2 e = min(v, 1.-v);
    float edge = smoothstep(.03,.09,min(e.x,e.y));
    if (n.y < -.5) ink = mix(.55, 1., edge);
    else hot = (n.z > .5 ? .95 : n.z < -.5 ? .38 : .62)*mix(.6,1.,edge);
    fog = min(1., 1.25*exp(-away/2600.));
  } else if (kind == ${KIND.seat}.) {
    float level = floor(v.y+.001);
    vec2 w = v*vec2(4.,3.);
    vec2 cell = floor(w), f = fract(w)-.5;
    float r = h(cell);
    float blur = clamp(max(fwidth(w.x),fwidth(w.y))*1.3-.3, 0., 1.);
    float person = mix(smoothstep(.5,.3,length(f*vec2(1.,.85)))*(.2+r*.8), .4, blur);
    float up = mix(.85, 1.25, lit);
    if (level == 4.) hot = .8*up+flash;
    else {
      ink = person*(1.-v.y/13.)*up;
      if (mod(floor(v.x),10.) == 0.) ink *= .25;
      if (r > .8) { hot = ink*1.15; ink *= .4; }
      // camera flashes, more of them once the shot goes in
      float beat = floor(t*11.+r*7.);
      if (h(cell+beat*3.1) > (ring > 0. ? .955 : .97)) { ink = 1.4; hot = 0.; }
      ink += flash*.7;
    }
  } else if (kind == ${KIND.wall}.) {
    ink = .08 + .14*max(0., -n.y);
  } else if (kind == ${KIND.glass}.) {
    // a glowing lobby, three floors behind thin steel
    vec2 w = v*vec2(3.,3.), f = fract(w);
    vec2 thin = max(vec2(.07,.1), fwidth(w)*.7);
    float pane = step(thin.x,f.x)*step(thin.y,f.y);
    float busy = h(floor(w)+7.);
    hot = pane*(.5+.35*(1.-f.y)+.25*step(.7,busy));
    if (busy > .86) { ink = pane; hot *= .5; }
    fog = exp(-away/1600.);
  } else if (kind == ${KIND.roof}.) {
    // steel trusses, with lamps along the inside edge
    float rib = step(.16, fract(v.x*2.));
    ink = mix(.95, .16, rib*step(.12,v.y)*step(v.y,.8));
    fog = exp(-away/1600.);
  } else if (kind == ${KIND.court}.) {
    vec4 c = texture(court, v);
    float drawn = ring > 0. ? step(feet, ring) : 0.;
    float plank = h(vec2(floor(p.y/.55), floor(p.x/7.+h(vec2(floor(p.y/.55),3.))*7.)));
    // light pools under the hoop that matters
    float pool = exp(-feet*feet/500.);
    ink = (.1 + .12*plank + .2*pool)*glow*mix(1., 1.4, lit);
    ink = max(ink, c.r*mix(.7, 1., drawn));
    float wake = .5*drawn*exp(-(ring-feet)/14.)*glow;
    if (c.g > .1 && c.r < .3) { hot = c.g*mix(.8, mix(1.25,1.,end), drawn)+wake; ink = 0.; }
    else ink += wake;
    if (flash > ink) { hot = max(hot, flash*1.1); }
  } else if (kind == ${KIND.hoop}.) {
    if (end > .35) discard;
    if (seed > .9) hot = .8+.4*n.z; else ink = seed*(.7+.5*n.z);
  } else if (kind == ${KIND.board}.) {
    if (end > .35) discard;
    vec2 q = vec2(abs(v.x), v.y);
    bool frame = q.x > 2.82 || q.y < .18 || q.y > 3.42;
    bool box2 = q.x < 1. && q.y > .6 && q.y < 2.1 && !(q.x < .86 && q.y > .74 && q.y < 1.96);
    ink = frame ? 1. : .14; if (box2) { hot = 1.; ink = 0.; }
  } else if (kind == ${KIND.net}.) {
    if (end > .35) discard;
    ink = .95;
  } else if (kind == ${KIND.beam}.) {
    float a = (1.-abs(v.x)); hot = .0; ink = a*a*pow(1.-v.y,1.6)*.5*dark;
    o = vec4(ink, hot, 0., 1.); return;
  }
  o = vec4(vec2(ink,hot)*fog, 0., 1.);
}`;

// the ball, always facing the camera. The sums are ballShade()'s, so it's the very same ball as the page's.
const BALL_VERT = `#version 300 es
layout(location=0) in vec2 at; uniform vec4 spot; uniform vec2 size; out vec2 q;
void main(){ q = vec2(at.x,-at.y)*1.12; gl_Position = vec4(spot.xy + at*1.12*size, spot.z, 1.); }`;
const BALL_FRAG = `#version 300 es
precision highp float; in vec2 q; uniform float spin, trail; out vec4 o;
void main(){
  float d = dot(q,q);
  if (trail > 0.) { o = vec4(0., trail*max(0.,1.-d), 0., 1.); return; }
  if (d > 1.254) discard;
  if (d > 1.) { o = vec4(0,0,1,1); return; }
  float z = sqrt(1.-d), c = cos(spin), s = sin(spin);
  float a = q.x*c+q.y*s, b = q.y*c-q.x*s, p = a*.86+z*.51, r = z*.86-a*.51;
  float seam = min(min(abs(p),abs(b)), abs(length(vec2(r*.9,b))-.62)*.9);
  float light = max(0., -q.x*.5-q.y*.62+z*.6);
  o = vec4(0., seam < .055 ? 0. : min(1., .26+light*.95), 1., 1.);
}`;

const FLAT_VERT = `#version 300 es
layout(location=0) in vec2 at; void main(){ gl_Position = vec4(at,0.,1.); }`;
// Prints the picture as dots. Landing, it thins out to the page's own grid, one dot in every ${CELL / PX}. Then the page shows through, in a
// circle that grows from the ball.
const DOTS_FRAG = `#version 300 es
precision highp float; uniform sampler2D scene; uniform vec3 bg, ink, hot; uniform vec4 wipe; uniform vec3 land; uniform float shown, flash;
uniform float grid[16]; out vec4 o;
void main(){
  ivec2 size = textureSize(scene,0), at = ivec2(gl_FragCoord.xy);
  ivec2 c = ivec2(at.x, size.y-1-at.y);
  vec3 seen = texelFetch(scene, at, 0).rgb;
  vec2 v = seen.rg*shown;
  float landed = seen.b > .5 ? 0. : land.x; // the ball stays whole
  int near = (c.y&3)*4+(c.x&3), wide = ((c.y>>1)&3)*4+((c.x>>1)&3);
  float open = clamp((abs(float(c.x)-float(size.x)*.5)-land.y)/land.z, 0., 1.);
  float hide = 1.-landed*(1.-(land.z > 0. ? open : .7));
  if (((c.x|c.y)&1) == 1) hide *= 1.-landed;
  v *= hide;
  float g = landed > .5 ? grid[wide] : grid[near];
  float edge = wipe.w - distance(vec2(c), wipe.xy);
  float lead = 1.-abs(edge)/14.;
  if (wipe.w > 0. && edge > 0. && grid[near] < edge/26.) { o = lead > grid[near] ? vec4(hot,1.) : vec4(0.); return; }
  vec3 dot = v.y > v.x ? hot : ink;
  o = vec4(max(v.x,v.y)+flash > g ? mix(dot, bg, landed*.7) : bg, 1.);
}`;

const build = (gl: WebGL2RenderingContext, vert: string, frag: string) => {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("no shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? "shader");
  const found = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    at: (name: string) => {
      if (!found.has(name)) found.set(name, gl.getUniformLocation(program, name));
      return found.get(name) ?? null;
    },
  };
};

/** The page's own court, as a picture to lay on the arena's floor. */
const courtPicture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 2048;
  canvas.height = 1024;
  const c = canvas.getContext("2d");
  if (!c) return canvas;
  c.fillStyle = "#000";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.setTransform(canvas.width / 120, 0, 0, canvas.height / 76, canvas.width / 2, canvas.height / 2);
  c.globalCompositeOperation = "lighter";
  c.fillStyle = "rgb(0 92 0)";
  for (const x of [-47, 28]) c.fillRect(x, -8, 19, 16);
  c.lineJoin = "round";
  const stroke = (all: [number, number][][], width: number, bright: number) => {
    c.strokeStyle = `rgb(${Math.round(bright * 255)} 0 0)`;
    c.lineWidth = width;
    c.beginPath();
    for (const points of all) points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  };
  for (const [width, bright] of STROKES) stroke(LINES, width / 4, bright);
  stroke(MARKS, 0.3, 0.7);
  return canvas;
};

export class Flight {
  private gl: WebGL2RenderingContext;
  private scene;
  private sphere;
  private dots;
  private things: WebGLVertexArrayObject;
  private card: WebGLVertexArrayObject;
  private count = 0;
  private beams = 0;
  private w = 0; // in dots
  private h = 0;
  private half = 336;
  private sharp: WebGLFramebuffer | null = null; // smooth edges
  private plain: WebGLFramebuffer | null = null; // what the dots are printed from
  private held: (() => void)[] = []; // how to let go of them
  private hole;
  private lens = track([[0, 0], [1, 0]]);

  /** Throws when the browser can't draw it. */
  constructor(
    private canvas: HTMLCanvasElement,
    name: string,
  ) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: true, depth: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("no webgl2");
    this.gl = gl;
    this.scene = build(gl, VERT, FRAG);
    this.sphere = build(gl, BALL_VERT, BALL_FRAG);
    this.dots = build(gl, FLAT_VERT, DOTS_FRAG);
    const words = name.split(" ");
    this.hole = gap(words);

    const { corners, beams } = world(words);
    this.count = corners.length / STRIDE;
    this.beams = beams;
    this.things = gl.createVertexArray();
    gl.bindVertexArray(this.things);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, corners, gl.STATIC_DRAW);
    [[3, 0], [3, 3], [2, 6], [2, 8]].forEach(([size, from], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, STRIDE * 4, from * 4);
    });
    this.card = gl.createVertexArray();
    gl.bindVertexArray(this.card);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, courtPicture());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.size();
  }

  size() {
    const { gl, canvas } = this;
    this.rest();
    this.w = canvas.width = Math.ceil(innerWidth / PX);
    this.h = canvas.height = Math.ceil(innerHeight / PX);
    canvas.style.width = `${this.w * PX}px`;
    canvas.style.height = `${this.h * PX}px`;
    this.half = (document.querySelector<HTMLElement>(".column")?.offsetWidth ?? 672) / 2;

    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    const buffer = (format: number) => {
      const made = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, made);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, format, this.w, this.h);
      this.held.push(() => gl.deleteRenderbuffer(made));
      return made;
    };
    this.sharp = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sharp);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, buffer(gl.RGBA8));
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, buffer(gl.DEPTH_COMPONENT24));
    gl.activeTexture(gl.TEXTURE0);
    const picture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, picture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, this.w, this.h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    this.held.push(() => gl.deleteTexture(picture));
    this.plain = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.plain);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0);

    // The last frame has to line up with the page's court, so the height it ends at comes from the window's size.
    const fov = 44;
    const scale = (courtScale(this.w / 2, this.h / 2) * CELL) / PX; // dots per foot
    const high = this.h / 2 / (scale * Math.tan((fov / 2) * DEG));
    const { x, z } = this.hole;
    // when, where, which way it looks (left or right, up or down, tilt) and how wide the lens is
    const tall = upright(this.w, this.h);
    // Where the camera lingers: as close as it can be with the whole name in the picture. A phone has to stand further back.
    const linger = SIGN.y - Math.max(205, SIGN.wide / 2 / (0.9 * Math.tan(40 * DEG) * (this.w / this.h)));
    this.lens = track([
      [0, 0, -2080, 66, 0, 3, 0, 78],
      [0.45, 0, -2050, 66, 0, 3, 0, 78],
      [1.35, 6, -1130, 92, -1, 3, -7, 88],
      [1.95, 0, linger - 270, 118, 0, 4, 3, 80],
      [2.7, x * 0.2, linger, 130, 0, tall ? 5 : 7, -2, tall ? 80 : 76],
      [3.22, x, SIGN.y - 8, z, 5, -9, 0, 82],
      [3.55, x * 0.7, -118, 108, 28, -34, 9, 76],
      [4.2, 33, -17, 23, 31, -36, 5, 66],
      [4.68, 41.2, -1.9, 16.2, 4, -76, 0, 54],
      [5, RIM, -0.15, 14.7, 0, -90, 0, 50],
      [HIT, RIM, -0.05, 14.4, 0, -90, 0, 51],
      [END, 0, 0, high, 0, -90, tall ? 90 : 0, fov],
      [END + 9, 0, 0, high, 0, -90, tall ? 90 : 0, fov],
    ]);
  }

  /** Lets go of the big buffers while it isn't playing. */
  rest() {
    const { gl } = this;
    for (const drop of this.held) drop();
    this.held = [];
    gl.deleteFramebuffer(this.sharp);
    gl.deleteFramebuffer(this.plain);
  }

  private camera(t: number) {
    const [x, y, z, yaw, pitch, roll, fov] = this.lens(t);
    // the bounce shakes it
    const since = t - HIT;
    const shake = since > 0 ? Math.exp(-since * 7) * 1.6 : 0;
    const [a, b, c] = [yaw * DEG, (pitch + Math.sin(since * 61) * shake) * DEG, (roll + Math.sin(since * 47) * shake) * DEG];
    const ahead: P3 = [Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)];
    const flat: P3 = [Math.cos(a), -Math.sin(a), 0];
    const over: P3 = [-Math.sin(a) * Math.sin(b), -Math.cos(a) * Math.sin(b), Math.cos(b)];
    const right = flat.map((v, i) => v * Math.cos(c) + over[i] * Math.sin(c)) as P3;
    const up = over.map((v, i) => v * Math.cos(c) - flat[i] * Math.sin(c)) as P3;
    return { eye: [x, y, z] as P3, ahead, right, up, zoom: 1 / Math.tan((fov / 2) * DEG) };
  }

  /** Where the ball is in the world, and how big. It leads the camera through the city, then takes the shot. */
  private lead = track([
    // ahead of the camera, right, up, radius
    [0, 4.05, 0, 0, 3],
    [0.4, 4.3, 0, 0, 3],
    [0.95, 46, 3, -5, 3.4],
    [1.45, 86, -13, 2, 4.4],
    [1.95, 92, 8, -24, 4.4], // under the name, so it can be read
    [2.6, 88, -1, -25, 4.2],
    [2.95, 80, -5, -4, 4],
    [3.5, 50, 0, 0, 2.2],
  ]);
  private shot = track([
    [3.2, 0, -90, 80, 2.2],
    [3.75, 22, -40, 42, 1.4],
    [4.3, 38.5, -5, 17.5, 0.39],
    [4.65, 41.2, -0.6, 12.6, 0.39],
    [HOOP, RIM, 0, 10, 0.39],
  ]);
  private ball(t: number): { at: P3; r: number } {
    if (t > HOOP) {
      const k = clamp((t - HOOP) / (HIT - HOOP));
      return { at: [RIM, 0, mix(10, 0.39, 0.35 * k + 0.65 * k * k)], r: 0.39 };
    }
    const k = smooth((t - 3.2) / 0.6);
    const [x, y, z, big] = this.shot(t);
    if (k === 1) return { at: [x, y, z], r: big };
    const { eye, ahead, right, up } = this.camera(t);
    const [far, over, above, r] = this.lead(t);
    const near = eye.map((v, i) => v + ahead[i] * far + right[i] * over + up[i] * above);
    return { at: near.map((v, i) => mix(v, [x, y, z][i], k)) as P3, r: mix(r, big, k) };
  }

  /**
   * One frame, `t` seconds in. `to` is where the ball on the page is, in CSS pixels. `wipe` is how far the page has come
   * through, 0 to 1, and `from` the point it starts at.
   */
  draw(t: number, to: Spot | null, wipe = 0, from: { x: number; y: number } | null = to) {
    const { gl, w, h } = this;
    const { eye, ahead, right, up, zoom } = this.camera(t);
    const [near, far] = [mix(1.5, 0.2, smooth((t - 3.85) / 0.4)), 4200];
    const wide = (zoom * h) / w;
    const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const [m, n] = [-(far + near) / (far - near), (-2 * far * near) / (far - near)];
    // camera space looks down -z
    const rows = [
      [...right.map((v) => v * wide), -dot(right, eye) * wide],
      [...up.map((v) => v * zoom), -dot(up, eye) * zoom],
      [...ahead.map((v) => -v * m), dot(ahead, eye) * m + n],
      [...ahead, -dot(ahead, eye)],
    ];
    const view = new Float32Array(16);
    rows.forEach((row, i) => row.forEach((v, j) => (view[j * 4 + i] = v)));
    const project = (p: P3) => {
      const [x, y, z, d] = rows.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2] + row[3]);
      return { x: x / d, y: y / d, z: z / d, d };
    };

    const land = smooth((t - END + LAND) / LAND);
    const ring = t > HIT ? (t - HIT) * 165 : 0;

    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sharp);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    const { program, at } = this.scene;
    gl.useProgram(program);
    gl.bindVertexArray(this.things);
    gl.uniformMatrix4fv(at("view"), false, view);
    gl.uniform3fv(at("eye"), eye);
    gl.uniform3fv(at("side"), right);
    gl.uniform1i(at("court"), 1);
    gl.uniform1f(at("t"), t);
    gl.uniform1f(at("name"), clamp((t - NAME) / 0.95));
    gl.uniform1f(at("swish"), t - HOOP - 0.02);
    gl.uniform1f(at("ring"), ring);
    gl.uniform1f(at("end"), land);
    gl.uniform1f(at("dark"), 1 - smooth((t - 3.2) / 0.5));
    gl.drawArrays(gl.TRIANGLES, 0, this.beams);

    // the ball, and the light it leaves behind
    const sphere = (spot: { x: number; y: number; z: number }, r: number, spin: number, trail = 0) => {
      gl.uniform4f(this.sphere.at("spot"), spot.x, spot.y, spot.z, 0);
      gl.uniform2f(this.sphere.at("size"), (r * h) / w, r);
      gl.uniform1f(this.sphere.at("spin"), spin);
      gl.uniform1f(this.sphere.at("trail"), trail);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const card = () => {
      gl.useProgram(this.sphere.program);
      gl.bindVertexArray(this.card);
    };
    if (t < HIT) {
      card();
      const { at: where, r } = this.ball(t);
      const spot = project(where);
      if (spot.d > near) sphere(spot, (r * zoom) / spot.d, t * 7);
    }
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    if (t < HOOP) {
      const front = this.ball(t);
      const most = (front.r * zoom) / project(front.at).d;
      const push = smooth((t - 0.4) / 0.4) * (1 - smooth((t - 3.95) / 0.5));
      for (let i = 1; i <= 26 && push; i++) {
        const { at: where, r } = this.ball(t - i * 0.014);
        const spot = project(where);
        // the camera has moved on since, so old light can be right in front of it: it never grows past the ball
        const size = (r * zoom) / spot.d;
        if (spot.d > near * 2 && size < most * 1.7) sphere(spot, size * (1.2 - i * 0.03), 0, push * 0.42 * (1 - i / 27));
      }
    }
    gl.useProgram(program);
    gl.bindVertexArray(this.things);
    gl.drawArrays(gl.TRIANGLES, this.beams, this.count - this.beams);
    gl.disable(gl.BLEND);
    gl.depthMask(true);

    if (t >= HIT) {
      // one long bounce, off the floor and onto the page
      card();
      gl.disable(gl.DEPTH_TEST);
      const k = clamp((t - HIT) / (END - HIT));
      const floor = project([RIM, 0, 0.39]);
      const r = (0.39 * zoom) / floor.d;
      const goal = to ? { x: (to.x * 2) / (w * PX) - 1, y: 1 - (to.y * 2) / (h * PX), r: (to.r * 2) / (h * PX) } : { x: floor.x, y: floor.y, r: 0 };
      const go = smooth(k);
      const hop = 4 * k * (1 - k);
      const x = mix(floor.x, goal.x, go);
      sphere({ x, y: mix(floor.y, goal.y, go) + hop * 0.34, z: 0 }, mix(r, goal.r, go) + hop * 0.2, (to?.spin ?? 0) + (1 - k) * 11);
    }

    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.sharp);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.plain);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.dots.program);
    gl.bindVertexArray(this.card);
    const style = getComputedStyle(this.canvas);
    const colour = (name: string, css: string) => gl.uniform3fv(this.dots.at(name), (css.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((v) => Number(v) / 255));
    colour("bg", style.outlineColor);
    colour("ink", style.color);
    colour("hot", style.caretColor);
    gl.uniform1i(this.dots.at("scene"), 0);
    gl.uniform1fv(this.dots.at("grid"), BAYER.map((v) => v / 255));
    gl.uniform1f(this.dots.at("shown"), clamp(t / 0.3));
    gl.uniform1f(this.dots.at("flash"), t > HIT ? 0.5 * Math.exp(-(t - HIT) * 16) : 0);
    gl.uniform3f(this.dots.at("land"), land, this.half / PX, isRoomy(w * PX, this.half) ? 150 / PX : 0);
    const middle = from ?? { x: innerWidth / 2, y: innerHeight / 2 };
    gl.uniform4f(this.dots.at("wipe"), middle.x / PX, middle.y / PX, 0, wipe ? wipe * (Math.hypot(w, h) + 30) : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
