"use client";

import { useEffect, useRef } from "react";
import { BAYER, CELL, clearOf } from "../lib/court";
import { intro, site } from "../lib/content";
import { clamp, drawStadium } from "../lib/stadium";

const FILL = 0.9; // the quickest the arena can light up, in seconds
const WAIT = 4; // never hold anyone longer than this
const FLIGHT = 2.1;
const rgb = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number);

/**
 * The loading screen: arena windows light up as the page loads, then the camera flies in and stops
 * over the court, which is the page background. layout.tsx decides whether it plays (`data-intro`):
 * once per visit, never with Reduce motion, never on a direct link to a project, never without JavaScript.
 */
export default function Intro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current;
    const text = textRef.current;
    const out = canvas?.getContext("2d");
    const buffer = document.createElement("canvas");
    const pen = buffer.getContext("2d", { willReadFrequently: true });
    if (!canvas || !text || !out || !pen) {
      delete root.dataset.intro;
      return;
    }

    let stop = () => {};
    const play = (again: boolean) => {
      stop();
      let frame = 0;
      let gone = 0;
      let ready = again ? 1 : 0; // what has really loaded
      let shown = 0; // what the arena shows
      let last = performance.now();
      let took = 0;
      let flying = 0;
      let img: ImageData | null = null;
      let half = 336;
      const off = new AbortController();

      const finish = () => {
        if (off.signal.aborted) return;
        off.abort();
        cancelAnimationFrame(frame);
        try {
          sessionStorage.setItem("seen", "1");
        } catch {}
        root.dataset.intro = "out";
        gone = window.setTimeout(() => delete root.dataset.intro, 700);
      };

      root.dataset.intro = "on";
      if (!again) void document.fonts.ready.then(() => (ready += 0.4));
      if (again) scrollTo(0, 0);
      else if (document.readyState === "complete") ready += 0.6;
      else addEventListener("load", () => (ready += 0.6), { signal: off.signal });

      const size = () => {
        canvas.width = innerWidth;
        canvas.height = innerHeight;
        buffer.width = Math.ceil(innerWidth / CELL);
        buffer.height = Math.ceil(innerHeight / CELL);
        half = (document.querySelector<HTMLElement>(".column")?.offsetWidth ?? 672) / 2;
        img = out.createImageData(canvas.width, canvas.height);
      };

      const draw = (now: number) => {
        const step = Math.min(0.05, (now - last) / 1000);
        last = now;
        took += step;
        if (took > WAIT) ready = 1;
        shown = Math.min(clamp(ready), shown + step / FILL);
        if (shown >= 1) flying += step;
        const fly = clamp((flying - 0.25) / FLIGHT);
        text.textContent = shown < 1 ? `${intro.loading} ${Math.floor(shown * 100)}%` : intro.ready;
        text.style.opacity = String(1 - clamp(fly * 5));

        if (img) {
          const { width: w, height: h } = buffer;
          drawStadium(pen, w, h, { loaded: shown, fly, seconds: took });
          const src = pen.getImageData(0, 0, w, h).data;
          const style = getComputedStyle(canvas);
          // the last frame matches the page background dot for dot
          const land = clamp((fly - 0.72) / 0.28);
          const alpha = Math.round((0.92 - 0.72 * land) * 255) << 24;
          const pack = ([r, g, b]: number[]) => (alpha | (b << 16) | (g << 8) | r) >>> 0;
          const ink = pack(rgb(style.color));
          const hot = pack(rgb(style.caretColor));
          const dot = land > 0.4 ? 2 : 3;
          const pixels = new Uint32Array(img.data.buffer);
          pixels.fill(0);
          const W = img.width;
          const H = img.height;
          for (let y = 0, i = 0; y < h; y++)
            for (let x = 0; x < w; x++, i += 4) {
              const hide = land ? 1 - land * (1 - clearOf(x * CELL, W, half)) : 1;
              if (Math.max(src[i], src[i + 1]) * hide <= BAYER[(y & 3) * 4 + (x & 3)]) continue;
              const color = src[i + 1] > src[i] ? hot : ink;
              for (let b = y * CELL; b < Math.min(H, y * CELL + dot); b++)
                for (let a = x * CELL; a < Math.min(W, x * CELL + dot); a++) pixels[b * W + a] = color;
            }
          out.putImageData(img, 0, 0);
        }
        if (fly >= 1) finish();
        else frame = requestAnimationFrame(draw);
      };

      const opts = { signal: off.signal, passive: true };
      addEventListener("resize", size, opts);
      for (const skip of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(skip, finish, opts);
      size();
      frame = requestAnimationFrame(draw);
      stop = () => {
        off.abort();
        cancelAnimationFrame(frame);
        clearTimeout(gone);
        if (root.dataset.intro === "out") delete root.dataset.intro;
      };
    };
    const replay = () => play(true);
    addEventListener("replay", replay);
    if (root.dataset.intro === "on") play(false);
    return () => {
      removeEventListener("replay", replay);
      stop();
    };
  }, []);

  return (
    <div className="intro" aria-hidden="true">
      <canvas ref={canvasRef} />
      <strong>{site.name}</strong>
      <p>
        <span ref={textRef}>{intro.loading}</span>
      </p>
      <small>{intro.skip}</small>
    </div>
  );
}
