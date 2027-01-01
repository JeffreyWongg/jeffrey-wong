"use client";

import { useEffect, useRef } from "react";
import { site } from "../lib/content";
import { ballShade } from "../lib/ball";
import { BAYER, CELL, house, isRoomy, shows, upright } from "../lib/court";
import { GRID, PX } from "../lib/dither";
import { arrives } from "../lib/scenes";
import { clamp, drawStadium, onFloor } from "../lib/stadium";

const APPEAR = 0.2; // seconds: the arena comes out of the dark, dot by dot
const LAMP = 0.15; // the floodlights come on one by one while the page loads, this far apart (.arena in globals.css), and carry on from there
const FLIGHT = 3.35; // the camera stops right above the court, level since about 2.8
const READ = 3.4; // the name has been up long enough: it wears off, and the players run on
const WORN = 0.3; // how long that takes
const SCREEN = 3.45; // the big picture starts to print, as the lights go down
const DIM = 4.2; // the players are as faint as they stay, all but the one with the ball
const HELLO = 3.6; // lil jeff hops up behind it, and welcomes them
const OPEN = 5.1; // the ball hits the floor of the picture, and a ring runs out from it with the page behind it
const PASS = 0.32; // before that, it leaves a player's hands and grows
const RING = 0.6; // how long the ring takes to the furthest corner
const BAND = 64; // how wide it is, in CSS pixels
const FALL = 0.4; // after the name, the floor turns into the page's own court
const LANDED = READ + FALL + 0.15; // it has
const LONG = OPEN + RING;
const SKIP = 0.4; // what's left of it after a tap
const INK = 0xd8e8f1; // the night page's cream, orange and black, as a canvas stores them
const HOT = 0x3880ff;
const DARK = 0x0c1013;
/** One of them on the dark, this bright: solid, so the day page behind doesn't shine through. */
const shade = (colour: number, k: number) => {
  const part = (at: number) => Math.round(((DARK >> at) & 255) * (1 - k) + ((colour >> at) & 255) * k) << at;
  return (0xff000000 | part(0) | part(8) | part(16)) >>> 0;
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const soft = (t: number, a: number, b: number) => clamp((t - a) / (b - a)) ** 2 * (3 - 2 * clamp((t - a) / (b - a)));

/** Stage.tsx keeps the ball out of the big picture until the welcome is over. */
const welcome = (on: boolean) => dispatchEvent(new CustomEvent("say", { detail: { scene: "welcome", seconds: on ? 60 : 0 } }));

/** Lets the page through one dot at a time: `step` of every 16 are open, in the order every picture here is printed in. */
const mask = (step: number, left: number, top: number) =>
  GRID.flatMap((v, i) => ((v / 255) * 16 < step ? [`conic-gradient(from 270deg at ${PX}px ${PX}px, #000 25%, #0000 0) ${(i & 3) * PX - left}px ${(i >> 2) * PX - top}px / ${PX * 4}px ${PX * 4}px`] : [])).join(",");

/**
 * The way in: the camera drops into an arena where the page's own game is already being played, and stops right above
 * the court. That court is the page background, and the same players carry on behind the page. It plays the first time
 * someone arrives (page.tsx decides that before the first paint) and from the "replay intro" button. Any tap, scroll or key
 * plays what's left in a moment.
 */
export default function Intro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ballRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current;
    const out = canvas?.getContext("2d");
    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const air = ballRef.current?.getContext("2d"); // the ball on its way from the court to the picture, over the page
    if (!canvas || !out || !pen || !air) return;
    let stop = () => {};

    const play = () => {
      stop();
      const page = document.querySelector<HTMLElement>(".column");
      const court = document.querySelector<HTMLElement>(".court");
      if (!page || !court) return void delete root.dataset.intro;
      if (location.hash.length > 1) location.hash = ""; // it ends on the front page, so it starts there
      const off = new AbortController();
      const opts = { signal: off.signal, passive: true };
      let frame = 0;
      let said = 0; // 1: the picture waits without its ball, 2: the ball is in
      let begun = false;
      let hand: [number, number] | null = null; // where the ball left from
      const parts: { el: HTMLElement; left: number; top: number; near: number; far: number; seen: 0 | 1 | 2 }[] = [];
      stop = () => {
        off.abort();
        cancelAnimationFrame(frame);
        page.style.removeProperty("mask");
        for (const made of ["--court", "--lights"]) root.style.removeProperty(made);
        house.lights = house.show = null;
        house.free?.();
        air.clearRect(0, 0, air.canvas.width, air.canvas.height);
        house.paint?.();
        if (said === 1) welcome(!(said = 2)); // cut short
        for (const { el } of parts) {
          el.style.removeProperty("visibility");
          el.style.removeProperty("mask");
        }
        delete root.dataset.intro;
      };
      root.style.removeProperty("--hop");
      const waited = document.getAnimations().find((a) => a instanceof CSSAnimation && a.animationName === "lamps")?.currentTime;
      const lit = Math.min(4, Math.floor(Number(waited ?? 0) / 1000 / LAMP)); // how many are on already
      try {
        localStorage.setItem("flown", "1"); // once is enough: page.tsx goes straight to the page next time
      } catch {}
      root.dataset.filmed = ""; // this is its entrance, so the page skips its own
      const appear = root.dataset.intro === "wait" ? 0 : APPEAR; // on arrival a picture of its first frame is already up (.arena in globals.css)
      root.dataset.intro = "on";
      scrollTo({ top: 0, behavior: "instant" });

      const [W, H] = [court.offsetWidth, court.offsetHeight];
      const [w, h] = [Math.ceil(W / CELL), Math.ceil(H / CELL)];
      [canvas.width, canvas.height, pen.canvas.width, pen.canvas.height] = [W, H, w, h];
      const half = page.offsetWidth / 2;
      const roomy = isRoomy(W, half);
      const { left, top } = page.getBoundingClientRect();
      // everything but the big picture and lil jeff waits for the ring
      const from = page.querySelector(".stage > button")?.getBoundingClientRect() ?? page.getBoundingClientRect();
      // where the big ball will be, and how big
      const into = arrives(Math.floor(from.width / PX), Math.floor(from.height / PX));
      const goal = { x: from.left + into.x * PX, y: from.top + into.y * PX, r: into.r };
      [air.canvas.width, air.canvas.height] = [W, H];
      for (const el of page.querySelectorAll<HTMLElement>(".top, main > p, .under-art, .story > *, .foot")) {
        const box = el.getBoundingClientRect();
        el.style.visibility = "hidden";
        const [dx, dy] = [Math.max(box.left - goal.x, 0, goal.x - box.right), Math.max(box.top - goal.y, 0, goal.y - box.bottom)];
        const far = Math.hypot(Math.max(goal.x - box.left, box.right - goal.x), Math.max(goal.y - box.top, box.bottom - goal.y));
        parts.push({ el, left: box.left, top: box.top, near: Math.hypot(dx, dy), far, seen: 0 });
      }
      const day = root.dataset.theme === "home";
      const pack = (colour: number, alpha: number) => ((Math.round(alpha * 255) << 24) | colour) >>> 0;
      const img = out.createImageData(W, H);
      const pixels = new Uint32Array(img.data.buffer);

      const print = (t: number) => {
        const fly = clamp(t / FLIGHT);
        // it ends as the page's own court: as faint, with the same dots, and cleared away behind the words
        const land = clamp((t - READ) / FALL);
        const dawn = day ? clamp((t - READ) / FALL) : 0; // by day the arena is still dark, and the boards come through it dot by dot
        const crowd = drawStadium(pen, w, h, { name: site.name, fly, thin: !roomy, t, fresh: 1 - soft(t, READ, READ + WORN), glow: 1 - land, lamps: Math.min(4, lit + t / LAMP) });
        const src = pen.getImageData(0, 0, w, h).data;
        const alpha = 1 - (day ? 0.5 : 0.78) * land;
        const [ink, hot, dark] = [pack(INK, alpha), pack(HOT, alpha), pack(DARK, 1)];
        const dot = land > 0.4 ? 2 : 3;
        const shown = (appear ? clamp(t / appear) : 1);
        pixels.fill(0);
        for (let y = 0, i = 0; y < h; y++)
          for (let x = 0; x < w; x++, i += 4) {
            const g = BAYER[(y & 3) * 4 + (x & 3)];
            if (day && (1 - dawn) * 255 > g) for (let b = y * CELL; b < Math.min(H, y * CELL + CELL); b++) pixels.fill(dark, b * W + x * CELL, b * W + Math.min(W, x * CELL + CELL));
            if (src[i + 2] > 127 && t < READ) { // his name, in solid paint
              for (let b = y * CELL; b < Math.min(H, y * CELL + CELL); b++) pixels.fill(ink, b * W + x * CELL, b * W + Math.min(W, x * CELL + CELL));
              continue;
            }
            const tone = Math.max(src[i], src[i + 1]) * (land ? 1 - land * (1 - shows(x * CELL, W, half)) : 1) * shown;
            if (tone <= g) continue;
            const fill = src[i + 1] > src[i] ? hot : ink;
            for (let b = y * CELL; b < Math.min(H, y * CELL + dot); b++) pixels.fill(fill, b * W + x * CELL, b * W + Math.min(W, x * CELL + dot));
          }
        // the people in the stands: a head, a shirt, and arms while the wave is on them
        const stamp = (x: number, y: number, wide: number, tall: number, fill: number) => {
          const [a, b] = [Math.max(0, x), Math.min(W, x + wide)];
          if (a < b) for (let j = Math.max(0, y); j < Math.min(H, y + tall); j++) pixels.fill(fill, j * W + a, j * W + b);
        };
        if (land < 1)
          for (const [i, f] of crowd.entries()) {
            if (((i * 37) % 100) / 100 < land * 2.5) continue; // they go one by one as the floor becomes the page's
            const n = Math.min(6, Math.round((f.foot * CELL * 2.1) / PX)); // how wide, in the players' dots
            if (n < 2) continue;
            const [head, high] = [n >> 1 || 1, Math.ceil(n * 0.9)];
            const x = Math.round(f.x * CELL / PX - n / 2) * PX;
            const y = Math.round(f.y * CELL / PX - (n > 2 ? f.up * 2 : 0)) * PX;
            stamp(x - PX, y - (head + 1) * PX, (n + 2) * PX, (head + high + 1) * PX, dark); // clear of whoever is behind
            stamp(x, y, n * PX, high * PX, shade(f.home ? HOT : INK, f.shirt * f.bold));
            stamp(x + ((n - head) >> 1) * PX, y - head * PX, head * PX, (head - (n > 3 ? 0.5 : 0)) * PX, shade(INK, f.bold));
            if (f.up > 0.3 && n > 2) for (const arm of [x - PX, x + n * PX]) stamp(arm, y - (head + 1) * PX, PX, (head + 2) * PX, shade(INK, f.bold));
          }
        out.putImageData(img, 0, 0);
        return { fly, dawn };
      };

      let t = 0;
      let rate = 1;
      let last = 0;
      let open = -1;
      const show = (seconds: number) => {
        const { fly, dawn } = t < LANDED ? print(t) : { fly: 1, dawn: 1 };
        const printed = clamp((t - SCREEN) / 0.5);
        const step = Math.ceil(printed * 16);
        if (printed && step !== open) page.style.mask = step < 16 ? mask(step, left, top) : "none";
        open = step;
        const reach = t < OPEN ? -1 : ringAt(t) - BAND / 2;
        for (const p of parts) {
          if (p.seen === 2 || reach < p.near) continue;
          if (!p.seen) p.el.style.visibility = "visible";
          p.seen = reach > p.far ? 2 : 1;
          p.el.style.mask = p.seen === 2 ? "none" : `radial-gradient(circle at ${goal.x - p.left}px ${goal.y - p.top}px, #000 ${reach}px, #0000 0)`;
        }
        const part = t >= OPEN ? "open" : t >= HELLO ? "up" : printed ? "land" : "on";
        if (root.dataset.intro !== part) root.dataset.intro = part;
        const real = clamp((t - READ - FALL) / (LANDED - READ - FALL));
        root.style.setProperty("--court", String(real));
        canvas.style.opacity = String(1 - real);
        const bright = 1 - soft(t, SCREEN, DIM);
        root.style.setProperty("--lights", String(bright));
        const first = !house.show;
        house.show = {
          place: (x, y) => {
            const [a, b, big] = onFloor(x, y, w, h, fly);
            return [a * CELL, b * CELL, big];
          },
          night: !day || dawn < 0.5,
          bright,
          arrived: real,
        };
        if (first) house.lineup?.(goal.x, upright(W, H) ? from.bottom + 76 : from.top - 4); // above the picture, or under it where lil jeff's words are in the way
        if (!begun && t >= READ) {
          begun = true;
          house.begin?.();
        }
        house.play?.(seconds);
        if (t >= OPEN - PASS) pass(clamp((t - OPEN + PASS) / PASS));
        if (t >= OPEN) ring();
      };
      const corner = Math.hypot(Math.max(goal.x, W - goal.x), Math.max(goal.y, H - goal.y)) + BAND;
      /** How far out the ring is: off the floor fast, then a little slower. */
      const ringAt = (at: number) => corner * (1 - (1 - clamp((at - OPEN) / RING)) ** 1.6);
      /** The same ring as a pressed button's, big enough for the whole page: solid at the front, and thinning out behind. */
      const ring = () => {
        const r = ringAt(t);
        const thin = 1 - 0.45 * clamp((t - OPEN) / RING);
        air.fillStyle = "#ff8038";
        for (let y = Math.max(0, Math.floor((goal.y - r) / CELL)) * CELL; y < Math.min(H, goal.y + r); y += CELL) {
          const dy = y - goal.y;
          const out = Math.sqrt(Math.max(0, r * r - dy * dy));
          const hole = Math.sqrt(Math.max(0, Math.max(0, r - BAND) ** 2 - dy * dy));
          for (const [a, b] of hole ? [[goal.x - out, goal.x - hole], [goal.x + hole, goal.x + out]] : [[goal.x - out, goal.x + out]])
            for (let x = Math.max(0, Math.ceil(a / CELL)) * CELL; x < Math.min(W, b); x += CELL) {
              const back = (r - Math.hypot(x - goal.x, dy)) / BAND;
              if ((1 - back) * thin * 255 > BAYER[((y / CELL) & 3) * 4 + ((x / CELL) & 3)]) air.fillRect(x, y, 3, 3);
            }
        }
      };
      /** The player's ball comes out of their hands, and gets bigger all the way into the picture. Same dots, same shading. */
      const pass = (k: number) => {
        hand ??= house.give?.() ?? [goal.x, goal.y];
        air.clearRect(0, 0, W, H);
        if (t > OPEN + 0.04) return; // the picture has its own now
        const big = k * k * (3 - 2 * k);
        const r = mix(2.8, goal.r, big); // in dots
        const x = mix(hand[0], goal.x, k);
        const y = mix(hand[1], goal.y, k * k) - Math.sin(k * Math.PI) * 30; // up, then slammed down
        const [i0, j0] = [(x - from.left) / PX, (y - from.top) / PX];
        const clear = r + Math.min(3, r * 0.3);
        for (let j = Math.floor(j0 - clear); j <= j0 + clear; j++)
          for (let i = Math.floor(i0 - clear); i <= i0 + clear; i++) {
            const [dx, dy] = [i + 0.5 - i0, j + 0.5 - j0];
            if (Math.hypot(dx, dy) > (day && j < 0 ? r : clear)) continue;
            const shade = r < 5 ? (Math.hypot(dx, dy) < r ? 255 : 0) : ballShade(dx / r, dy / r, (k - 1) * 3);
            air.fillStyle = shade > GRID[(j & 3) * 4 + (i & 3)] ? "#ff8038" : "#13100c";
            air.fillRect(from.left + i * PX, from.top + j * PX, PX, PX);
          }
      };
      const tick = (now: number) => {
        const gone = Math.min(0.05, last ? (now - last) / 1000 : 0);
        last = now;
        t += gone * rate;
        if (!said) welcome(!!(said = 1)); // it's already up when the picture prints
        if (said === 1 && t >= OPEN) welcome(!(said = 2));
        if (t >= LONG) return stop();
        show(gone); // the game keeps its own pace while the rest hurries
        frame = requestAnimationFrame(tick);
      };
      const hurry = () => {
        if (rate > 1) return;
        rate = Math.max(1, (LONG - t) / SKIP);
        root.style.setProperty("--hop", `${0.45 / rate}s`); // lil jeff hurries too, or he'd still be on his way up at the end
      };
      for (const skip of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(skip, hurry, opts);
      addEventListener("resize", () => stop(), opts);
      addEventListener("hashchange", () => location.hash.length > 1 && stop(), opts); // someone opened a page
      frame = requestAnimationFrame(tick);
    };

    addEventListener("replay", play);
    if (root.dataset.intro === "wait") play();
    return () => {
      removeEventListener("replay", play);
      const playing = !!root.dataset.intro;
      stop();
      if (playing) root.dataset.intro = "wait"; // so the next mount can pick it up
    };
  }, []);

  return (
    <>
      <div className="arena" aria-hidden="true">
        <canvas ref={canvasRef} />
      </div>
      <div className="intro" aria-hidden="true" />
      <canvas ref={ballRef} className="pass" aria-hidden="true" />
    </>
  );
}
