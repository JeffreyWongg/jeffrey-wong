// The way in, drawn: a flat sheet the size of the window with the page on it, looked at through one formula. While the
// formula bends the sheet around a ball you see a ball, and when it stops bending it you see the page. The dots never
// move, they only turn on and off. Plain WebGL2, no library.
import { courtScale, CELL, isRoomy } from "./court";
import { build, GRID_GL } from "./gl";

const clamp = (n: number) => Math.max(0, Math.min(1, n));
/** 0 before `a`, 1 after `b`, and soft at both ends. */
export const ease = (t: number, a: number, b: number) => clamp((t - a) / (b - a)) ** 2 * (3 - 2 * clamp((t - a) / (b - a)));

export type Grey = { w: number; h: number; data: Uint8ClampedArray };
export type Box = { x: number; y: number; w: number; h: number };
export type Sheet = {
  w: number; // the window, in CSS pixels
  h: number;
  half: number; // half the page's column
  sharp: number; // device pixels per CSS pixel
  /** the words and the year of squares: red is the pixel font in ink, green is orange, blue is the small words in ink */
  words: HTMLCanvasElement;
  wide: number; // its pixels per CSS pixel
  pictures: Box[]; // on whole device pixels
  day: boolean; // the light page
  /** 0 to 1, and `pane` has its own alpha. `ink` and `hot` print the pictures, `line` and `paint` the court, `word` and `link` the words, `dark` the ball's shadow */
  colours: Record<"ink" | "hot" | "pane" | "line" | "paint" | "word" | "link" | "dark", number[]>;
};

/** How big the sheet is and how curved, t seconds in. Both reach the page's own values at 2.45. */
export function shape(t: number, { w, h }: { w: number; h: number }) {
  const feet = courtScale(Math.ceil(w / CELL), Math.ceil(h / CELL)) * CELL;
  const ball = Math.min(0.17 * h, 0.24 * w);
  const go = 1 - (1 - clamp((t - 0.6) / 1.85) ** 1.7) ** 2.6;
  return { feet, s: Math.exp(Math.log((0.56 * ball) / (18 * feet)) * (1 - go)), c: (1 - go) ** 1.25 / ball };
}

/** How much of the ball's leather is left. */
export const leather = (t: number) => 1 - ease(t, 0.75, 1.85);

/** From a place on the sheet to the place on the screen, both from the middle of the window, and how far round the ball it is. */
export function onScreen(x: number, y: number, s: number, c: number): [number, number, number] {
  const n = Math.hypot(x, y) * s * c;
  const m = s * (n > 1e-4 ? Math.sin(n) / n : 1);
  return [x * m, y * m, n];
}

const vert = `void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`;
const head = `
uniform vec2 uWin; uniform float uSharp, uS, uC; out vec4 o;
${GRID_GL}
vec2 here(){ return vec2(gl_FragCoord.x, uWin.y * uSharp - gl_FragCoord.y) / uSharp; }
// from a place on the screen to the place on the sheet it looks at
vec2 onSheet(vec2 d){ float k = length(d) * uC; return d * (k > 1e-4 ? asin(min(k, 1.)) / k : 1.) / uS; }
`;
const floorFrag = `${head}
uniform sampler2D uWords; uniform vec3 uHot, uLine, uPaint, uWord, uLink, uDark; uniform float uFeet, uHalf, uRoomy, uDay;
uniform float uLeather, uLines, uRoom, uPixel, uSmall, uOpen, uLod; uniform vec2 uDim;
vec2 seg(vec2 p, vec2 a, vec2 b){ return p - a - (b - a) * clamp(dot(p - a, b - a) / dot(b - a, b - a), 0., 1.); }
vec2 ring(vec2 p, vec2 at, float r){ vec2 v = p - at; float n = max(length(v), 1e-4); return v * (1. - r / n); }
void near(inout vec2 a, vec2 b){ if (dot(b, b) < dot(a, a)) a = b; }
const vec2 HOOP = vec2(41.75, 0);
float turn(vec2 p){ vec2 v = p - HOOP; return abs(atan(v.y, -v.x)); } // round the hoop, from the middle of the court
void main(){
  ivec2 at = ivec2(floor(here() / 2.));
  vec2 d = (vec2(at) + .5) * 2. - uWin * .5;
  float k = length(d) * uC;
  if (k >= 1.) { o = vec4(0); return; }
  float g = grid(at);
  vec2 q = onSheet(d);
  vec2 p = abs(q / uFeet); // both halves of the court are the same
  float bend = asin(22. / 23.75);
  float three = turn(p) < bend * 1.12 ? abs(length(p - HOOP) - 23.75) : 99.;
  float seam = min(min(p.x, p.y), three) * uFeet;

  // leather, lit from the upper left like the ball in the hoop picture
  vec3 n = vec3(d * uC, sqrt(max(0., 1. - k * k)));
  float light = max(0., dot(n, vec3(-.5, -.62, .6)));
  float lit = min(1., .26 + .95 * light);
  float hot = lit * uLeather * (seam < 12. ? uLines : 1.);

  // the court
  float room = uRoomy > .5 ? clamp((abs(q.x) - uHalf) / 150., 0., 1.) : .7;
  float shows = uLines * mix(1., room, uRoom);
  float line1 = shows, paint = p.x > 28. && p.x < 47. && p.y < 8. ? shows * 92. / 255. : 0.;
  float gl = g, gp = g;
  if (uRoomy < .5) {
    // with words on top of it the page prints its court with fewer dots, and so does this by the time they come
    if ((at.x & 1) + (at.y & 1) > 0) line1 *= 1. - uRoom; else gl = grid(at >> 1);
    if ((at.x & 3) + (at.y & 3) > 0) paint *= 1. - uRoom; else gp = grid(at >> 2);
  }
  vec2 v = vec2(p.x, max(p.y - 25., 0.));
  near(v, ring(p, vec2(0), 6.));
  near(v, seg(p, vec2(0, 25), vec2(47, 25)));
  near(v, seg(p, vec2(47, 0), vec2(47, 25)));
  near(v, seg(p, vec2(28, 8), vec2(47, 8)));
  near(v, seg(p, vec2(28, 0), vec2(28, 8)));
  near(v, ring(p, vec2(28, 0), 6.));
  near(v, seg(p, vec2(41.75 - cos(bend) * 23.75, 22), vec2(47, 22)));
  if (turn(p) < bend) near(v, ring(p, HOOP, 23.75));
  near(v, ring(p, HOOP, .75));
  // a line is as wide as it is on the sheet, and never too thin on screen to be one unbroken row of dots
  vec2 out1 = normalize(p + 1e-5); float along = dot(v, out1);
  vec2 seen = vec2(along * sqrt(1. - k * k), (v.x * out1.y - v.y * out1.x) * (k > 1e-4 ? k / asin(k) : 1.)) * uFeet * uS;
  bool line = length(v) * uFeet < 3.2 || length(seen) < 1.3;

  vec3 c = uHot; float a = 0.;
  if (paint > gp) { c = uPaint; a = uDim.y; }
  if (hot > g) { c = uHot; a = 1.; }
  else if (uDay > .5 && uLeather > g && (lit <= g || (seam < 12. && uLines <= g))) { c = uDark; a = 1.; } // by day the ball brings its own shadow
  if (line && line1 > gl) { c = uLine; a = uDim.x; }

  // the words, until the page shows its own through this dot
  vec2 uv = q / uWin + .5;
  if (uPixel + uSmall > 0. && g >= uOpen && uv == clamp(uv, 0., 1.)) {
    vec3 w = textureLod(uWords, uv, uLod).rgb * vec3(uPixel, uPixel, uSmall);
    if (max(w.r, w.b) > g) { c = uWord; a = 1.; }
    else if (w.g > g) { c = uLink; a = 1.; }
  }
  o = vec4(c * a, a);
}`;
const pictureFrag = `${head}
uniform sampler2D uGrey; uniform vec4 uBox, uPane; uniform vec2 uCorner, uDots; uniform vec3 uInk, uHot; uniform float uShow, uLod;
void main(){
  // every picture counts its dots from its own corner, the way the page prints it
  vec2 size = uBox.zw / uDots;
  ivec2 at = ivec2(floor((here() - uCorner) / size - 1e-3)); // a pixel right between two dots goes to the first, as in the browser
  vec2 moved = bend(uBox.xy - uWin * .5) + uWin * .5 - uCorner; // the corner sits on a whole pixel
  vec2 q = onSheet(uCorner + moved + (vec2(at) + .5) * size - uWin * .5) + uWin * .5 - uBox.xy;
  vec2 edge = min(q, uBox.zw - q);
  if (min(edge.x, edge.y) < 0. || max(edge.x, edge.y) < 4.) discard;
  vec2 tone = textureLod(uGrey, q / uBox.zw, uLod).rg * uShow;
  if (max(tone.r, tone.g) > grid(at)) o = vec4(tone.g > tone.r ? uHot : uInk, 1);
  else if (uPane.a > .99 ? uShow > grid(at) : uPane.a > 0.) o = vec4(uPane.rgb * uPane.a, uPane.a);
  else discard;
}`.replace("void main(){", `vec2 bend(vec2 p){ float n = length(p) * uS * uC; return p * uS * (n > 1e-4 ? sin(n) / n : 1.); }
void main(){`);

/** Throws when there's no WebGL2 or the graphics card won't take the shaders. */
export function makeSheet(canvas: HTMLCanvasElement, sheet: Sheet) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("no webgl2");
  const { w, h, half, sharp, words, wide, pictures, colours, day } = sheet;
  const roomy = isRoomy(w, half);
  canvas.width = Math.round(w * sharp);
  canvas.height = Math.round(h * sharp);
  const floor = build(gl, vert, floorFrag);
  const picture = build(gl, vert, pictureFrag);
  gl.bindVertexArray(gl.createVertexArray());
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  const texture = () => {
    const made = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return made;
  };
  const text = texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, words);
  gl.generateMipmap(gl.TEXTURE_2D);
  const greys = pictures.map(() => ({ made: texture(), last: null as Grey | null }));

  return {
    /** `from` is each picture's drawing as the page has it now. `alone` means the page shows its own pictures already. */
    draw(t: number, from: (Grey | null)[], alone: boolean, open: number, late = 0) {
      const { feet, s, c } = shape(t, sheet);
      const start = ({ program, at: u }: typeof floor) => {
        gl.useProgram(program);
        gl.uniform2f(u("uWin"), w, h);
        gl.uniform1f(u("uSharp"), sharp);
        gl.uniform1f(u("uS"), s);
        gl.uniform1f(u("uC"), c);
        gl.uniform3fv(u("uHot"), colours.hot);
        return u;
      };
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0, 0, canvas.width, canvas.height);
      const u = start(floor);
      gl.bindTexture(gl.TEXTURE_2D, text);
      gl.uniform1f(u("uFeet"), feet);
      gl.uniform1f(u("uHalf"), half);
      gl.uniform1f(u("uRoomy"), roomy ? 1 : 0);
      gl.uniform1f(u("uDay"), day ? 1 : 0);
      gl.uniform3fv(u("uLine"), colours.line);
      gl.uniform3fv(u("uPaint"), colours.paint);
      gl.uniform3fv(u("uWord"), colours.word);
      gl.uniform3fv(u("uLink"), colours.link);
      gl.uniform3fv(u("uDark"), colours.dark);
      gl.uniform1f(u("uLeather"), leather(t));
      gl.uniform1f(u("uLines"), ease(t, 1, 1.4));
      gl.uniform1f(u("uRoom"), ease(t, 1.5, 1.85));
      gl.uniform1f(u("uPixel"), ease(t, late ? 2.05 : 1.85, 2.35));
      gl.uniform1f(u("uSmall"), ease(t, 2.15, 2.45));
      gl.uniform1f(u("uOpen"), open);
      // beside the words the lights go down after the landing; under them they're down before the first word
      const room = ease(t, 1.5, 1.85);
      const [lines, paint] = roomy ? [1, 1] : day ? [0.4, 0.28] : [0.12, 0.12];
      const gone = roomy ? 1 - clamp((t - 2.45) / 0.3) : t >= 2.45 ? 0 : 1;
      gl.uniform2f(u("uDim"), gone * (1 + (lines - 1) * room), gone * (1 + (paint - 1) * room));
      gl.uniform1f(u("uLod"), Math.log2((2 * wide) / s));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      const show = ease(t, late ? 1.9 : 1.7, 2.3);
      if (alone || !show) return;

      const v = start(picture);
      gl.uniform3fv(v("uInk"), colours.ink);
      gl.enable(gl.SCISSOR_TEST);
      gl.uniform1f(v("uShow"), show);
      gl.uniform1f(v("uLod"), Math.max(0, -Math.log2(s)));
      gl.uniform4fv(v("uPane"), t >= 1.85 ? colours.pane : [0, 0, 0, 0]);
      const bend = (x: number, y: number) => {
        const [a, b] = onScreen(x - w / 2, y - h / 2, s, c);
        return [a + w / 2, b + h / 2];
      };
      pictures.forEach((box, i) => {
        const [grey, kept] = [from[i], greys[i]];
        if (!grey) return;
        gl.bindTexture(gl.TEXTURE_2D, kept.made);
        if (grey !== kept.last) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, grey.w, grey.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, grey.data);
          gl.generateMipmap(gl.TEXTURE_2D);
          kept.last = grey;
        }
        const [x, y] = bend(box.x, box.y).map((n) => Math.round(n * sharp) / sharp);
        gl.uniform4f(v("uBox"), box.x, box.y, box.w, box.h);
        gl.uniform2f(v("uCorner"), x, y);
        gl.uniform2f(v("uDots"), grey.w, grey.h);
        // only this part of the window: its edges bulge a little while the sheet is still curved
        const ends = [0, 0.5, 1].flatMap((a) => [0, 0.5, 1].map((b) => bend(box.x + box.w * a, box.y + box.h * b)));
        const [l, r] = [Math.min(...ends.map((p) => p[0])) - 6, Math.max(...ends.map((p) => p[0])) + 6];
        const [top, low] = [Math.min(...ends.map((p) => p[1])) - 6, Math.max(...ends.map((p) => p[1])) + 6];
        gl.scissor(Math.floor(l * sharp), Math.floor((h - low) * sharp), Math.ceil((r - l) * sharp), Math.ceil((low - top) * sharp));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
    },
    /** Gives the graphics card its memory back. */
    end: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
