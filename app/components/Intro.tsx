"use client";

import { useEffect, useRef } from "react";
import { reel } from "../lib/ball";
import { PX } from "../lib/dither";
import { flat, look, makeTiles } from "../lib/tiles";

const LONG = 3.5; // seconds
const LEAVE = 1.45; // when the camera starts to pull back
const STEP = 0.15; // how often the picture changes: long enough to see the tiles turn
const SLOW = 0.5;
const SKIP = 0.4; // what's left of it after a tap
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const rgb = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((n) => Number(n) / 255);

/**
 * The way in: so close to the hoop picture that its dots are tiles on a wall, turning over as the ball drops through the
 * net. Then the camera pulls back until the wall is the picture on the page. Nothing is a recording: the shot is the one
 * the page's own hoop takes, and the page moves with the same camera, so there's no cut between them. It plays when
 * someone arrives (page.tsx decides that before the first paint) and from the "replay intro" button. Any tap, scroll or
 * key lands it at once.
 */
export default function Intro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let made: ReturnType<typeof makeTiles> | null = null;
    let stop = () => {};

    const play = (asked?: Event) => {
      stop();
      const page = document.querySelector<HTMLElement>(".column");
      const art = document.querySelector<HTMLElement>("main > .stage canvas");
      if (!page || !art) return void delete root.dataset.intro;
      if (location.hash.length > 1) location.hash = ""; // it ends on the front page, so it starts there
      const off = new AbortController();
      const opts = { signal: off.signal, passive: true };
      let frame = 0;
      stop = () => {
        off.abort();
        cancelAnimationFrame(frame);
        for (const name of ["transform", "transform-origin", "will-change"]) page.style.removeProperty(name);
        root.style.removeProperty("--in");
        reel.pace = 1;
        reel.over?.();
        delete root.dataset.intro;
      };
      scrollTo({ top: 0, behavior: "instant" });

      let tiles: ReturnType<typeof makeTiles>;
      try {
        tiles = made ??= makeTiles(canvas);
      } catch {
        stop(); // no graphics card: the page is simply there
        if (asked) dispatchEvent(new Event("nointro")); // but someone who pressed the button hears why
        return;
      }
      let rate = 1;
      let t = 0;
      for (const skip of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(skip, () => void (rate = Math.max(rate, (LONG - t) / SKIP)), opts);

      let [w, h] = [innerWidth, innerHeight];
      let box = { left: 0, top: 0 };
      const fit = () => {
        [w, h] = [innerWidth, innerHeight];
        page.style.transform = "none";
        box = art.getBoundingClientRect();
        const { left, top } = page.getBoundingClientRect();
        page.style.transformOrigin = `${-left}px ${-top}px`;
        tiles.size(w, h, Math.min(devicePixelRatio, 2));
      };
      let shown = -1; // when the picture last changed
      const film = () => {
        const dots = reel.dots;
        if (!dots) return;
        tiles.place({ left: box.left, top: box.top, cols: dots.w, rows: dots.h, dot: PX });
        tiles.picture((i) => (dots.data[i * 4 + 3] ? (dots.data[i * 4 + 2] === dots.hot[2] ? 2 : 1) : 0), t);
        shown = t;
      };
      const follow = { x: 0, y: 0, r: 0 };

      let last = 0;
      let waited = 0;
      const start = (now: number) => {
        // the hoop has to have been drawn once
        if ((!reel.dots || !reel.shoot) && waited++ < 90) return void (frame = requestAnimationFrame(start));
        if (!reel.dots || !reel.shoot) return stop();
        root.dataset.filmed = ""; // this is its entrance, so the page skips its own
        fit();
        addEventListener("resize", fit, opts);
        const style = getComputedStyle(art);
        tiles.colours({ ink: rgb(style.color), hot: rgb(style.caretColor), pane: rgb(getComputedStyle(canvas).color) });
        reel.shoot();
        reel.pace = SLOW;
        const at = reel.spot?.();
        if (at) Object.assign(follow, at);
        film();
        root.dataset.intro = "on";
        last = now;
        frame = requestAnimationFrame(tick);
      };
      const tick = (now: number) => {
        const dt = Math.min(0.05, (now - last) / 1000) * rate;
        last = now;
        t += dt;
        const out = ease((t - LEAVE) / (LONG - LEAVE));
        reel.pace = mix(SLOW, 1, out) * Math.min(rate, 2);
        if (t - shown >= STEP * (1 - out * 0.7)) film();

        // it trails the ball a little, the way someone filming would
        const at = reel.spot?.() ?? follow;
        const near = 1 - Math.exp(-dt * 7);
        follow.x = mix(follow.x, at.x, near);
        follow.y = mix(follow.y, at.y, near);
        follow.r = at.r;
        const x = box.left + follow.x * PX;
        const y = box.top + follow.y * PX;
        const r = follow.r * PX;
        const far = 1.39 * Math.max(w, h * 0.8);
        const close = far / Math.max(2, Math.min(h * 0.62, w * 0.72) / (r * 2)) * (1 + 0.12 * Math.min(1, t / LEAVE));
        const d = close * (far / close) ** out;
        const g = clamp((1 - d / far) / (1 - close / far)); // how much of the way is left
        const low = Math.max(y + r * 0.15, box.top + (h * 0.4 * d) / far); // most of the window is wall, even on a tall phone
        const aim: [number, number, number] = [mix(w / 2, x + r * 0.15, g), mix(h / 2, low, g), 0];
        const from = [-0.26 * (1 - out), -0.16 * (1 - out), 1];
        const n = Math.hypot(...from);
        const view = look([aim[0] + (from[0] / n) * d, aim[1] + (from[1] / n) * d, (from[2] / n) * d], aim, far);
        const level = ease((t - LONG * 0.64) / (LONG * 0.33));

        page.style.willChange = "transform";
        page.style.transform = flat(view, w, h);
        root.style.setProperty("--in", ease((t - LONG * 0.5) / (LONG * 0.36)).toFixed(3));
        const gone = clamp((t - LONG) / 0.12); // the picture underneath is the same by now
        tiles.draw({ view, t, flat: level, show: ease(t / 0.2) * (1 - gone), ball: [x, y, 0], scale: r / 37 });
        if (gone >= 1) return stop();
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(start);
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
    <div className="intro" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
