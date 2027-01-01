"use client";

import { useEffect, useRef } from "react";
import { floor } from "../lib/content";
import { BAYER, CELL, courtScale, house, isRoomy, LINES, MARKS, open, shows, STROKES, upright } from "../lib/court";
import { letter, type Dot } from "../lib/floor";
import { Pickup, type Player } from "../lib/pickup";
import { dots as figure, pose, type Body, type Ink } from "../lib/players";

const LIGHT = 190;
const RIPPLE = 1.6; // seconds
const PRESS = 190; // how far the ring from a pressed button reaches, in CSS pixels
const DOT = 2; // CSS pixels: the players are made of the same dots as the pictures
const BALL = 2.8; // how big the ball is, in those
const FAN: Body = { speed: 0, run: 0, still: 1, guard: 0, act: null, ball: null };

type Paint = Dot & { hot?: boolean; secret?: boolean };
type Fan = { x: number; y: number; home: boolean; beat: number };
const HIDDEN = 0.05; // how much of the sideline shows before the cursor finds it
const CHEER = 2400; // ms
const SPLASH = 1700; // ms the word stays up after a basket in the background game
const SHINE = 1500; // ms the lights stay up after a made shot

/**
 * A dotted court behind the page, with a quiet pickup game on it. The cursor lights it up, and finds what is
 * nearly invisible otherwise: the painted names, the scoreboard, the fans and the referee.
 */
export default function CourtLines() {
  const courtRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const court = courtRef.current;
    const field = gameRef.current;
    const c = court?.getContext("2d");
    const g = field?.getContext("2d");
    if (!court || !field || !c || !g) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const game = new Pickup();
    let dots: Paint[] = [];
    let lines: Paint[] = [];
    let fans: Fan[] = [];
    let wave = { x: 0, at: -9999 }; // someone clicked a fan
    let basket = { home: true, at: -9999 };
    let tall = false; // the court stands on its end
    let board = "";
    const turns = new Map<Player, number>(); // which way each of them faces: 1 is right, and they turn through 0
    let drawn = 0;
    let held: [number, number] = [0, 0]; // where the small ball was last seen
    let mouse = { x: -999, y: -999 };
    let ripple: { x: number; y: number; at: number; press?: true } | null = null;
    let scored = -9999; // when someone last made a shot at the big hoop
    /** The house lights: 0 while the page is being read, 1 right after a made shot. */
    const shine = () => {
      if (house.lights !== null) return house.lights;
      const age = performance.now() - scored;
      return age < SHINE ? Math.min(1, age / 120, (SHINE - age) / 600) : 0;
    };
    let queued = 0;
    let frame = 0;
    let last = 0;
    let feet = 1;
    let half = 316;
    let roomy = false;

    const fade = (x: number) => shows(x, innerWidth, half);
    /** Behind the words nothing lights up as much, so they stay easy to read. */
    const calm = (x: number) => (roomy ? 0.2 + 0.8 * open(x, innerWidth, half) : 1);
    const lit = (x: number, y: number) => Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / LIGHT);

    const paint = () => {
      queued = 0;
      const style = getComputedStyle(court);
      c.clearRect(0, 0, court.width, court.height);
      const ink = style.color; // read once: there are thousands of dots
      const age = ripple ? (performance.now() - ripple.at) / 1000 : RIPPLE;
      const ring = age * 1000;
      const hot = style.caretColor;
      const up = shine();
      // by day the lines are real white paint on the boards, so they can be stronger than lights in the dark
      const day = document.documentElement.dataset.theme === "home";
      const faint = day ? (roomy ? 0.85 : 0.4) : roomy ? 0.22 + up * 0.3 : 0.12;
      for (const d of dots) {
        let glow = lit(d.x, d.y);
        if (ripple && age < RIPPLE) {
          const off = Math.abs(Math.hypot(d.x - ripple.x, d.y - ripple.y) - ring);
          glow = Math.max(glow, Math.max(0, 1 - off / 110) * (1 - age / RIPPLE));
        }
        c.fillStyle = d.hot ? hot : ink;
        const hush = calm(d.x);
        c.globalAlpha = Math.min(1, ((d.secret ? HIDDEN : (day && d.hot ? faint * 0.7 : faint) - up * 0.3 * (1 - hush)) + glow * 0.75 * hush) * (0.6 + 0.4 * hush));
        c.fillRect(d.x, d.y, 2, 2);
      }
      // There are no court dots behind the words, so a pressed button brings its own: a ring that starts at the cursor.
      if (ripple?.press && ring < PRESS * 2) {
        const r = PRESS * (1 - (1 - ring / (PRESS * 2)) ** 2);
        const left = Math.floor((ripple.x - r) / CELL);
        const top = Math.floor((ripple.y - r) / CELL);
        const across = Math.ceil((r * 2) / CELL) + 1;
        c.fillStyle = hot;
        c.globalAlpha = 0.9;
        for (let j = top; j <= top + across; j++)
          for (let i = left; i <= left + across; i++) {
            const inside = r - Math.hypot(i * CELL - ripple.x, j * CELL - ripple.y);
            if (inside < 0 || inside > 34) continue;
            if ((1 - inside / 34) * (1 - r / PRESS) * 330 > BAYER[(j & 3) * 4 + (i & 3)]) c.fillRect(i * CELL, j * CELL, 2, 2);
          }
      }
      if (ripple && age < RIPPLE) queue();
      else ripple = null;
    };
    const queue = () => {
      queued ||= requestAnimationFrame(paint);
    };

    const players = () => {
      g.clearRect(0, 0, field.width, field.height);
      const style = getComputedStyle(field);
      const show = house.show; // the way in is playing, and says where everyone goes
      const [ink, accent] = show?.night ? ["#f1e8d8", "#ff8038"] : [style.color, style.caretColor];
      const night = show?.night || Number(ink.match(/\d+/)?.[0]) > 128;
      const cheer = !show && ripple !== null && !ripple.press; // pressing a button isn't a basket
      const lights = shine();
      const at = (x: number, y: number) => {
        if (!show) return spot(tall ? -y : x, tall ? x : y);
        const [across, down, big] = show.place(x, y);
        return [court.width / 2 + across, court.height / 2 + down, big];
      };
      const strong = (alpha: number) => (show ? alpha + (1 - alpha) * show.bright : alpha);
      const arrived = show ? show.arrived : 1;
      // The game runs the whole width of the page. Behind the words it is faint enough to read over: 4.5:1 for the grey text.
      const [pale, warm] = night ? [0.18, 0.32] : [0.13, 0.22];
      const clear = (x: number) => open(x, innerWidth, half);
      const seen = (x: number, full: number, least: number) => least + (Math.max(full, least) - least) * clear(x);
      const now = performance.now();
      const gone = Math.min(0.1, (now - drawn) / 1000);
      drawn = now;
      const whole = (n: number) => Math.round(n / DOT) * DOT; // on the page's dots
      const person = (body: Body, x: number, y: number, turn: number, size: number, shade: (part: Ink) => string) => {
        const shape = pose(body);
        for (const [i, j, wide, part] of figure(shape, turn, size)) {
          if (part === "j" && body === game.ref) for (let k = 0; k < wide; k++) { // a striped shirt
            if ((i + k) & 1) continue;
            g.fillStyle = ink;
            g.fillRect(whole(x) + (i + k) * DOT, whole(y) + j * DOT, DOT, DOT);
          } else {
            g.fillStyle = shade(part);
            g.fillRect(whole(x) + i * DOT, whole(y) + j * DOT, wide * DOT, DOT);
          }
        }
        return shape.ball;
      };
      const round = (x: number, y: number, r: number) => {
        for (let j = -Math.ceil(r); j < r; j++) {
          const half = Math.round(Math.sqrt(Math.max(0, r * r - (j + 0.5) ** 2)));
          if (half) g.fillRect(whole(x) - half * DOT, whole(y) + j * DOT, half * 2 * DOT, DOT);
        }
      };
      /** The ball, `up` dots off the floor at x, y, with a thin gap to whoever is behind it. */
      const ball = (x: number, y: number, up: number, size: number) => {
        const r = Math.max(1, BALL * size);
        const top = y - up * DOT * size;
        held = [x, top];
        g.globalCompositeOperation = "destination-out";
        g.globalAlpha = 1;
        round(x, top, r + 1);
        g.globalCompositeOperation = "source-over";
        g.globalAlpha = game.star ? 1 : strong(roomy ? seen(x, 0.7 + lights * 0.3, 0.45) : 0.45);
        g.fillStyle = accent;
        round(x, top, r);
      };
      /** They face what they're looking at, as it is on the screen, and take a moment to turn. */
      const facing = (p: Player, x: number) => {
        const to = at(p.eye.x, p.eye.y)[0] - x;
        const was = turns.get(p) ?? (to < 0 ? -1 : 1);
        const goal = Math.abs(to) > 14 ? Math.sign(to) : was < 0 ? -1 : 1;
        const turn = was + Math.max(-gone * 9, Math.min(gone * 9, goal - was));
        turns.set(p, turn);
        return turn;
      };
      for (const f of arrived ? fans : []) {
        // a basket gets its own fans up; the wave runs outwards from whoever was clicked
        const since = now - basket.at;
        const turn = now - wave.at - Math.abs(f.x - wave.x) * 1.1;
        const up = (since < CHEER && f.home === basket.home) || (turn > 0 && turn < 420);
        const hop = !up ? 0 : turn > 0 && turn < 420 ? Math.sin((turn / 420) * Math.PI) * 10 : Math.abs(Math.sin(now / 140 + f.beat)) * 7;
        g.globalAlpha = arrived * open(f.x, innerWidth, half) * (HIDDEN + lit(f.x, f.y - 20) * 0.75);
        person(up ? { ...FAN, act: { what: "cheer", t: 0.45 } } : FAN, f.x, f.y - hop, f.beat > 4 ? 1 : -1, 1, (part) => (part === "j" && f.home ? accent : ink));
      }
      if (roomy && arrived) {
        const [x, y] = at(game.ref.x, game.ref.y);
        g.globalAlpha = arrived * clear(x) * (HIDDEN + lit(x, y) * 0.75);
        person(game.ref, x, y, facing(game.ref, x), 1, () => ink);
      }
      for (const p of [...game.players].sort((a, b) => at(a.x, a.y)[1] - at(b.x, b.y)[1])) {
        const [x, y, size] = at(p.x, p.y);
        const big = show ? size ** 0.65 : 1; // from high up they'd be lost in the crowd at their true size
        const least = p.team === 0 ? warm : pale;
        const star = p === game.star; // everyone else goes dim, and the light stays on whoever brings the ball
        g.globalAlpha = star ? 1 : strong(roomy ? seen(x, Math.min(1, 0.6 + lit(x, y) * 0.5 + lights * 0.5), least) : least);
        const turn = facing(p, x);
        const body = cheer && !show && !p.ball ? { ...p, act: { what: "cheer" as const, t: 0.2 + ((now / 1000 + p.run * 0.2) % 0.45) } } : p;
        if (show?.night && show.bright > 0.05) {
          const solid = g.globalAlpha;
          g.globalAlpha = show.bright;
          g.fillStyle = "#13100c";
          for (const [i, j, wide] of figure(pose(body), turn, big)) g.fillRect(whole(x) + (i - 1) * DOT, whole(y) + (j - 1) * DOT, (wide + 2) * DOT, 3 * DOT);
          g.globalAlpha = solid;
        }
        const hand = person(body, x, y, turn, big, (part) => (part === "j" && p.team === 0 ? accent : ink));
        if (hand) ball(x + hand[0] * turn * DOT * big, y, hand[1], big);
      }
      if (!game.gone && !game.players.some((p) => p.ball)) {
        const [x, y, size] = at(game.ball.x, game.ball.y);
        ball(x, y, game.ball.z, show ? size ** 0.65 : 1);
      }
      if (!show) splash(at, now);
    };

    /** SPLASH! over the hoop someone just scored on: the letters jump up one after another, and drops fly off. */
    const splash = (at: (x: number, y: number) => number[], now: number) => {
      const age = now - basket.at;
      if (age > SPLASH) return;
      const word = "SPLASH!";
      const pixel = 3;
      const wide = (word.length * 6 - 1) * pixel;
      let [hx, hy] = at(basket.home ? 41.75 : -41.75, 0);
      if (!roomy) {
        // on a phone the only open space is the scene with the hoop
        const box = document.querySelector('.stage > button[data-now="ball"]')?.getBoundingClientRect();
        if (!box?.height) return;
        [hx, hy] = [box.left + box.width * 0.42, box.top + 86];
      }
      const left = Math.max(8, Math.min(field.width - wide - 8, Math.round(hx - wide / 2)));
      // on lil jeff's side it lands under whatever he has out, never on his words
      const side = roomy && !basket.home ? document.querySelector(".chat .talk")?.getBoundingClientRect() : null;
      const under = side?.height && side.right > left && side.left < left + wide ? side.bottom + 24 : 60;
      const top = roomy ? Math.min(field.height - 40, Math.max(under, Math.min(field.height - 160, Math.round(hy - 78)))) : Math.round(hy - 78);
      const fading = Math.min(1, (SPLASH - age) / 400);
      g.fillStyle = getComputedStyle(field).caretColor;
      g.globalAlpha = fading * 0.95;
      [...word].forEach((char, i) => {
        const k = (age - i * 55) / 260;
        if (k < 0) return;
        const jump = k < 1 ? Math.sin(k * Math.PI) * 14 - (1 - k) * 10 : Math.sin(now / 130 + i) * 1.5;
        for (const [a, b] of letter(char).cells) g.fillRect(left + (i * 6 + a) * pixel, Math.round(top - jump) + b * pixel, pixel, pixel);
      });
      for (let i = 0; i < 12; i++) {
        const s = age / 800;
        if (s > 1) break;
        const angle = Math.PI * (1.08 + (i / 11) * 0.84);
        const far = 26 + s * (46 + (i % 3) * 16);
        const size = i % 2 ? pixel : pixel * 2;
        g.globalAlpha = (1 - s) * 0.95;
        g.fillRect(Math.round(hx + Math.cos(angle) * far), Math.round(hy - 8 + Math.sin(angle) * far * 0.8 + s * s * 60), size, size);
      }
    };

    const tick = (ms: number) => {
      frame = requestAnimationFrame(tick);
      if (house.show) return void (last = ms); // the way in moves the game along itself
      if (ms - last < 30) return;
      game.step(Math.min(0.1, (ms - last) / 1000));
      last = ms;
      if (board !== read()) {
        const [home, away] = board.split(",");
        if (game.score.join() !== `${home},${away}`) basket = { home: String(game.score[0]) !== home, at: performance.now() };
        repaint();
      }
      players();
    };
    const run = () => {
      cancelAnimationFrame(frame);
      players();
      if (!still.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };

    /** A point on the floor, from feet to CSS pixels. */
    const spot = (x: number, y: number) => [court.width / 2 + x * feet, court.height / 2 + y * feet];

    /** The words around the edge. They sit on the same grid of dots as the lines. */
    const words = () => {
      const out: Paint[] = [];
      const W = court.width;
      const H = court.height;
      const snap = (v: number) => Math.round(v / CELL) * CELL;
      const put = (text: string, x: number, y: number, { hot = false, turn = 0, scale = 1 } = {}) => {
        const word = letter(text, scale);
        const [left, top] = [snap(x), snap(y)];
        for (const [i, j] of word.cells) {
          // turn 1 reads downwards, -1 reads upwards
          const [a, b] = turn === 1 ? [word.h - 1 - j, i] : turn === -1 ? [j, word.w - 1 - i] : [i, j];
          out.push({ x: left + a * CELL, y: top + b * CELL, hot, secret: true });
        }
        return { w: word.w * CELL, h: word.h * CELL };
      };
      const size = (text: string, scale = 1) => {
        const word = letter(text, scale);
        return { w: word.w * CELL, h: word.h * CELL };
      };
      const [x0, y0] = spot(-47, -25);
      const [x1, y1] = spot(47, 25);
      if (tall || !roomy) return out; // the words would run into the page
      // the baselines, as big as the gap beside the court allows
      floor.ends.forEach((text, i) => {
        const room = i ? W - x1 : x0;
        const scale = room > 84 && size(text, 2).w < (y1 - y0) * (i ? 0.52 : 0.9) ? 2 : 1;
        const box = size(text, scale);
        if (box.h + 12 > room) return;
        put(text, i ? x1 + (room - box.h) / 2 : (room - box.h) / 2, i ? y0 + 24 : (H - box.w) / 2, { hot: true, turn: i ? 1 : -1, scale }); // lil jeff stands at the other end of this one
      });
      const line = size("X").h;
      const edge = W / 2 - half - 28;
      if (y0 < line + 16) return out;
      // the scorer's table
      let x = x0;
      const clock = String(Math.ceil(game.clock));
      const full = floor.teams.map((team, i) => `${team} ${game.score[i]}`);
      const short = floor.teams.map((team, i) => `${team[0]} ${game.score[i]}`);
      const fits = x0 + full.reduce((sum, text) => sum + size(text).w + 32, size("24").w) <= edge;
      // two-digit scores need the gaps smaller, or the clock runs into the page
      const spare = fits ? 32 : (edge - x0 - short.reduce((sum, text) => sum + size(text).w, size("24").w)) / 2;
      const space = spare < 20 ? 24 : Math.min(32, spare); // too tight for all three, so the clock goes
      floor.teams.forEach((_, i) => {
        const text = (fits ? full : short)[i]; // both teams or neither: short names when it's tight
        const box = size(text);
        put(text, x, y1 + (H - y1 - line) / 2, { hot: !i });
        x += box.w + space;
      });
      if (x + size(clock).w <= edge) put(clock, x, y1 + (H - y1 - line) / 2, { hot: game.clock <= 5 });
      return out;
    };
    const read = () => [...game.score, Math.ceil(game.clock)].join();
    const repaint = () => {
      board = read();
      dots = [...lines, ...words()];
      queue();
    };

    const layout = () => {
      const W = (court.width = field.width = court.offsetWidth);
      const H = (court.height = field.height = court.offsetHeight);
      tall = upright(W, H);
      half = (document.querySelector<HTMLElement>(".column")?.offsetWidth ?? 632) / 2;
      roomy = isRoomy(W, half);
      const w = Math.ceil(W / CELL);
      const h = Math.ceil(H / CELL);
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const p = off.getContext("2d");
      if (!p) return;
      const s = courtScale(w, h);
      feet = s * CELL;
      p.setTransform(s, 0, 0, s, w / 2, h / 2);
      if (tall) p.rotate(Math.PI / 2);
      p.lineJoin = "round";
      // behind words the lines are thin and clean; in the open they glow
      for (const [width, bright] of roomy ? STROKES : STROKES.slice(-1)) {
        p.strokeStyle = `rgb(255 255 255 / ${bright})`;
        p.lineWidth = width / s;
        p.beginPath();
        for (const points of LINES) points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
        p.stroke();
      }
      p.strokeStyle = "rgb(255 255 255 / 0.7)";
      p.lineWidth = 1.2 / s;
      p.beginPath();
      for (const points of MARKS) points.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
      p.stroke();
      // fans stand along the far sideline, where there's room for them
      fans = [];
      const [left, line] = spot(-47, -25);
      if (roomy && !tall && line > 54)
        for (let x = left + 16, i = 0; x < W - left; x += 38, i++) {
          const jitter = Math.sin(i * 127.1) * 43758.5;
          const odd = jitter - Math.floor(jitter);
          if (open(x, innerWidth, half) > 0.05) fans.push({ x: Math.round(x + odd * 10 - 5), y: Math.round(line - 7 - odd * 5), home: odd > 0.45, beat: odd * 6 });
        }
      const data = p.getImageData(0, 0, w, h).data;
      lines = [];
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++)
          if (data[(y * w + x) * 4 + 3] * fade(x * CELL) > BAYER[(y & 3) * 4 + (x & 3)]) lines.push({ x: x * CELL, y: y * CELL });
      // the paint in front of each hoop
      const [deep, wide] = tall ? [8, 19] : [19, 8];
      for (const end of [-1, 1]) {
        const [kx, ky] = tall ? spot(0, end * 37.5) : spot(end * 37.5, 0);
        const reach = [(tall ? deep : deep / 2) * feet, (tall ? wide / 2 : wide) * feet];
        const gap = roomy ? CELL : CELL * 2;
        for (let y = Math.ceil((ky - reach[1]) / gap) * gap; y < ky + reach[1]; y += gap)
          for (let x = Math.ceil((kx - reach[0]) / gap) * gap; x < kx + reach[0]; x += gap) {
            // one flat coat, like a painted floor
            if (92 * fade(x) > BAYER[((y / gap) & 3) * 4 + ((x / gap) & 3)]) lines.push({ x, y, hot: true });
          }
      }
      repaint();
      run();
    };

    const off = new AbortController();
    const opts = { signal: off.signal, passive: true };
    const recolor = () => {
      queue();
      players();
    };
    addEventListener("resize", layout, opts);
    document.addEventListener("visibilitychange", run, opts);
    still.addEventListener("change", run, opts);
    addEventListener(
      "swish",
      (e) => {
        if (still.matches || !(e instanceof CustomEvent)) return;
        scored = performance.now();
        ripple = { x: e.detail.x, y: e.detail.y, at: scored };
        queue();
      },
      opts,
    );
    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        mouse = { x: e.clientX, y: e.clientY };
        document.body.style.cursor = bare(e.target) && fan(mouse.x, mouse.y) ? "pointer" : "";
        queue();
      },
      opts,
    );
    // the floor can be clicked where nothing is in front of it
    const bare = (target: EventTarget | null) => target instanceof Element && target.matches("html, body, .column, main");
    const fan = (x: number, y: number) => fans.find((f) => Math.abs(x - f.x) < 19 && y < f.y + 6 && y > f.y - 46);
    document.addEventListener(
      "click",
      (e) => {
        if (!bare(e.target)) return;
        if (still.matches) return;
        const starter = fan(e.clientX, e.clientY);
        if (starter) {
          wave = { x: starter.x, at: performance.now() };
          return;
        }
        // a player hops if you click on them, and the floor answers either way
        game.players.forEach((p) => {
          const [x, y] = spot(tall ? -p.y : p.x, tall ? p.x : p.y);
          if (Math.abs(x - e.clientX) < 24 && e.clientY < y + 10 && e.clientY > y - 50 && !p.act && !p.ball) p.act = { what: "cheer", t: 0 };
        });
        ripple = { x: e.clientX, y: e.clientY, at: performance.now() };
        queue();
      },
      opts,
    );
    // every button and link sends a ripple out too, except the ball, which has to go in first
    document.addEventListener(
      "click",
      (e) => {
        const button = e.target instanceof Element ? e.target.closest("a, button, summary") : null;
        if (!button || still.matches || button.closest(".stage > button")) return;
        const box = button.getBoundingClientRect();
        // a key press has no cursor, so it starts from the middle of the button
        const [x, y] = e.detail ? [e.clientX, e.clientY] : [box.left + box.width / 2, box.top + box.height / 2];
        ripple = { x, y, at: performance.now(), press: true };
        queue();
      },
      { ...opts, capture: true },
    );
    const theme = new MutationObserver(recolor);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    house.paint = paint;
    house.play = (seconds) => {
      if (seconds > 0) game.step(Math.min(0.1, seconds));
      board = read(); // a basket now gets no cheers later
      players();
    };
    house.lineup = (x, y) => {
      const [across, down] = [(x - court.width / 2) / feet, (y - court.height / 2) / feet];
      game.lineup(tall ? { x: Math.max(down, 6), y: -across } : { x: across, y: down }, tall);
      turns.clear();
      repaint();
    };
    house.begin = () => game.begin();
    house.give = () => {
      game.give();
      return held;
    };
    house.free = () => game.free();
    layout();
    return () => {
      house.paint = house.lineup = house.begin = house.give = house.free = house.play = null;
      document.body.style.cursor = "";
      off.abort();
      theme.disconnect();
      cancelAnimationFrame(queued);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <canvas ref={courtRef} aria-hidden="true" className="court floor" />
      <canvas ref={gameRef} aria-hidden="true" className="court" />
    </>
  );
}
