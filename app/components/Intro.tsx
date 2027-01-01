"use client";

import { useEffect, useRef } from "react";
import { site } from "../lib/content";
import { BAYER, CELL, house, isRoomy, shows } from "../lib/court";
import { GRID, PX } from "../lib/dither";
import { clamp, drawStadium, onFloor } from "../lib/stadium";

const APPEAR = 0.3; // seconds: the arena comes out of the dark, dot by dot
const FLIGHT = 3.2; // the camera stops right above the court
const PAGE = 2.6; // the page starts to print
const DONE = 3.4; // all of it is there, and lil jeff hops up
const LONG = 3.9; // the lights are down
const HELLO = 2; // the big picture says hello for this long once the page is there, then it's the hoop
const SKIP = 0.4; // what's left of it after a tap
const INK = 0xd8e8f1; // the night page's cream, orange and black, as a canvas stores them
const HOT = 0x3880ff;
const DARK = 0x0c1013;
const soft = (t: number, a: number, b: number) => clamp((t - a) / (b - a)) ** 2 * (3 - 2 * clamp((t - a) / (b - a)));

/** Stage.tsx puts the welcome on the big picture for this many seconds. */
const welcome = (seconds: number) => dispatchEvent(new CustomEvent("say", { detail: { scene: "welcome", seconds } }));

/** Lets the page through one dot at a time: `step` of every 16 are open, in the order every picture here is printed in. */
const mask = (step: number, left: number, top: number) =>
  GRID.flatMap((v, i) => ((v / 255) * 16 < step ? [`conic-gradient(from 270deg at ${PX}px ${PX}px, #000 25%, #0000 0) ${(i & 3) * PX - left}px ${(i >> 2) * PX - top}px / ${PX * 4}px ${PX * 4}px`] : [])).join(",");

/**
 * The way in: the camera drops into an arena where the page's own game is already being played, and stops right above
 * the court. That court is the page background, and the same players carry on behind the page. It plays when someone
 * arrives (page.tsx decides that before the first paint) and from the "replay intro" button. Any tap, scroll or key
 * plays what's left in a moment.
 */
export default function Intro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nameRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current;
    const name = nameRef.current;
    const out = canvas?.getContext("2d");
    const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!canvas || !name || !out || !pen) return;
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
      stop = () => {
        off.abort();
        cancelAnimationFrame(frame);
        page.style.removeProperty("mask");
        for (const made of ["--court", "--lights"]) root.style.removeProperty(made);
        house.lights = house.show = null;
        house.paint?.();
        if (said > HELLO) welcome((said = HELLO)); // cut short, so the page is there now
        delete root.dataset.intro;
      };
      root.style.removeProperty("--hop");
      root.dataset.filmed = ""; // this is its entrance, so the page skips its own
      root.dataset.intro = "on";
      scrollTo({ top: 0, behavior: "instant" });

      const [W, H] = [court.offsetWidth, court.offsetHeight];
      const [w, h] = [Math.ceil(W / CELL), Math.ceil(H / CELL)];
      [canvas.width, canvas.height, pen.canvas.width, pen.canvas.height] = [W, H, w, h];
      const half = page.offsetWidth / 2;
      const roomy = isRoomy(W, half);
      const { left, top } = page.getBoundingClientRect();
      const day = root.dataset.theme === "home";
      const pack = (colour: number, alpha: number) => ((Math.round(alpha * 255) << 24) | colour) >>> 0;
      const img = out.createImageData(W, H);
      const pixels = new Uint32Array(img.data.buffer);

      const print = (t: number) => {
        const fly = clamp(t / FLIGHT);
        drawStadium(pen, w, h, { fly, thin: !roomy });
        const src = pen.getImageData(0, 0, w, h).data;
        // it ends as the page's own court: as faint, with the same dots, and cleared away behind the words
        const land = clamp((fly - 0.72) / 0.28);
        const alpha = 1 - (day ? 0.5 : 0.78) * land;
        const dawn = day ? clamp((fly - 0.62) / 0.18) : 0; // by day the arena is still dark, and the boards come through it dot by dot
        const [ink, hot, dark] = [pack(INK, alpha), pack(HOT, alpha), pack(DARK, 1)];
        const dot = land > 0.4 ? 2 : 3;
        const shown = clamp(t / APPEAR);
        pixels.fill(0);
        for (let y = 0, i = 0; y < h; y++)
          for (let x = 0; x < w; x++, i += 4) {
            const g = BAYER[(y & 3) * 4 + (x & 3)];
            if (day && (1 - dawn) * 255 > g) for (let b = y * CELL; b < Math.min(H, y * CELL + CELL); b++) pixels.fill(dark, b * W + x * CELL, b * W + Math.min(W, x * CELL + CELL));
            const tone = Math.max(src[i], src[i + 1]) * (land ? 1 - land * (1 - shows(x * CELL, W, half)) : 1) * shown;
            if (tone <= g) continue;
            const fill = src[i + 1] > src[i] ? hot : ink;
            for (let b = y * CELL; b < Math.min(H, y * CELL + dot); b++) pixels.fill(fill, b * W + x * CELL, b * W + Math.min(W, x * CELL + dot));
          }
        out.putImageData(img, 0, 0);
        return { fly, dawn };
      };

      let t = 0;
      let rate = 1;
      let last = 0;
      let open = -1;
      let said = 0;
      const show = (seconds: number) => {
        const { fly, dawn } = t < DONE ? print(t) : { fly: 1, dawn: 1 };
        name.style.opacity = String(1 - clamp(fly * 5 - 1.6));
        const printed = clamp((t - PAGE) / (DONE - PAGE));
        const step = Math.ceil(printed * 16);
        if (printed && step !== open) page.style.mask = step < 16 ? mask(step, left, top) : "none";
        open = step;
        const part = t >= DONE ? "up" : printed ? "land" : "on";
        if (root.dataset.intro !== part) root.dataset.intro = part;
        const real = clamp((t - FLIGHT) / (DONE - FLIGHT));
        root.style.setProperty("--court", String(real));
        canvas.style.opacity = String(1 - real);
        const bright = 1 - soft(t, PAGE, LONG);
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
        if (first) house.warm?.();
        house.play?.(seconds);
      };
      const tick = (now: number) => {
        const gone = Math.min(0.05, last ? (now - last) / 1000 : 0);
        last = now;
        t += gone * rate;
        if (!said) welcome((said = 60)); // it's already up when the page prints
        if (said > HELLO && t >= DONE) welcome((said = HELLO));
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
        <strong ref={nameRef}>{site.name}</strong>
      </div>
      <div className="intro" aria-hidden="true" />
    </>
  );
}
