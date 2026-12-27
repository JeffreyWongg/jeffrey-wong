"use client";

import { useEffect, useRef } from "react";
import { ballShade, pageBall } from "../lib/ball";
import { BAYER, CELL, isRoomy, shows } from "../lib/court";
import { intro, site } from "../lib/content";
import { clamp, drawStadium } from "../lib/stadium";

const APPEAR = 0.6; // the arena comes out of the dark, dot by dot, in seconds
const FLIGHT = 3;
const HIT = 0.52; // the ball reaches centre court this far into the flight
const PIXEL = 2; // the ball is drawn as finely as the one on the page
const rgb = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number);

/**
 * The stadium fly-in follows one basketball. It drops into a dim arena, the light from its bounce draws the court and
 * fills the stands, and it lands where the ball on the page is. The court it ends on is the page background. It
 * plays the first time someone comes (page.tsx decides that before the first paint), and again from the "fly in" button under the
 * art. Any tap, scroll or key ends it.
 */
export default function Intro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current;
    const text = textRef.current;
    const out = canvas?.getContext("2d");
    const buffer = document.createElement("canvas");
    const pen = buffer.getContext("2d", { willReadFrequently: true });
    if (!canvas || !text || !out || !pen) return;

    let stop = () => {};
    const play = () => {
      stop();
      let frame = 0;
      let gone = 0;
      let shown = 0; // how far out of the dark it is
      let last = performance.now();
      let flying = 0;
      let img: ImageData | null = null;
      let half = 336;
      const off = new AbortController();

      const finish = () => {
        if (off.signal.aborted) return;
        off.abort();
        cancelAnimationFrame(frame);
        root.dataset.intro = "out";
        gone = window.setTimeout(() => {
          cancelAnimationFrame(frame);
          delete root.dataset.intro;
        }, 700);
      };

      root.dataset.intro = "on";
      scrollTo(0, 0);

      const size = () => {
        canvas.width = innerWidth;
        canvas.height = innerHeight;
        buffer.width = Math.ceil(innerWidth / CELL);
        buffer.height = Math.ceil(innerHeight / CELL);
        half = (document.querySelector<HTMLElement>(".column")?.offsetWidth ?? 672) / 2;
        img = out.createImageData(canvas.width, canvas.height);
      };

      const ball = (x: number, y: number, r: number, spin: number) => {
        if (r < 2) return;
        out.fillStyle = getComputedStyle(canvas.parentElement ?? canvas).backgroundColor;
        out.beginPath();
        out.arc(x, y, r, 0, Math.PI * 2);
        out.fill();
        out.fillStyle = getComputedStyle(canvas).caretColor;
        for (let j = Math.floor((y - r) / PIXEL); j * PIXEL < y + r; j++)
          for (let i = Math.floor((x - r) / PIXEL); i * PIXEL < x + r; i++)
            if (ballShade(((i + 0.5) * PIXEL - x) / r, ((j + 0.5) * PIXEL - y) / r, spin) > BAYER[(j & 3) * 4 + (i & 3)]) out.fillRect(i * PIXEL, j * PIXEL, PIXEL, PIXEL);
      };
      // while the arena fades away, the ball stays on top of the page's own, so there's only ever one
      const handOver = () => {
        const to = pageBall.now;
        if (img && to) {
          out.putImageData(img, 0, 0);
          ball(to.x, to.y, to.r, to.spin);
        }
        frame = requestAnimationFrame(handOver);
      };

      const draw = (now: number) => {
        const step = Math.min(0.05, (now - last) / 1000);
        last = now;
        shown = Math.min(1, shown + step / APPEAR);
        flying += step;
        const fly = clamp(flying / FLIGHT);
        text.style.opacity = String(1 - clamp(fly * 6 - 0.3));

        if (img) {
          const { width: w, height: h } = buffer;
          const ring = fly > HIT ? ((fly - HIT) / 0.2) * 170 : 0;
          const above = drawStadium(pen, w, h, { fly, ring, thin: !isRoomy(canvas.width, half) });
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
              const hide = land ? 1 - land * (1 - shows(x * CELL, W, half)) : 1;
              if (Math.max(src[i], src[i + 1]) * hide * shown <= BAYER[(y & 3) * 4 + (x & 3)]) continue;
              const color = src[i + 1] > src[i] ? hot : ink;
              for (let b = y * CELL; b < Math.min(H, y * CELL + dot); b++)
                for (let a = x * CELL; a < Math.min(W, x * CELL + dot); a++) pixels[b * W + a] = color;
            }
          out.putImageData(img, 0, 0);
          if (fly < HIT) {
            const fall = fly / HIT;
            const { x, y, foot } = above(300 * (1 - fall ** 1.7) + 4);
            ball(x * CELL, y * CELL, foot * (13 - 8 * fall) * CELL, fly * 16);
          } else {
            // one long bounce, off the floor and onto the page
            const k = (fly - HIT) / (1 - HIT);
            const from = above(4);
            const to = pageBall.now;
            const start = { x: from.x * CELL, y: from.y * CELL, r: from.foot * 5 * CELL };
            const mix = (a: number, b: number) => a + (b - a) * k;
            const hop = canvas.height * 0.3 * 4 * k * (1 - k);
            if (to) ball(mix(start.x, to.x), mix(start.y, to.y) - hop, mix(start.r, to.r) + 14 * 4 * k * (1 - k), to.spin + (1 - k) * 9);
            else ball(start.x, start.y - hop, start.r * (1 - k), fly * 16);
          }
        }
        if (fly >= 1) {
          finish();
          handOver();
        }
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
    addEventListener("replay", play);
    if (root.dataset.intro === "wait") play();
    return () => {
      removeEventListener("replay", play);
      stop();
      if (root.dataset.intro === "on") root.dataset.intro = "wait"; // so the next mount can pick it up
    };
  }, []);

  return (
    <div className="intro" aria-hidden="true">
      <canvas ref={canvasRef} />
      <strong ref={textRef}>{site.name}</strong>
      <small>
        <span className="keys">{intro.skip}</span>
        <span className="taps">{intro.tap}</span>
      </small>
    </div>
  );
}
