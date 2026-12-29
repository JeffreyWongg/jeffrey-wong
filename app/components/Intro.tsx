"use client";

import { useEffect, useRef } from "react";
import { pageBall } from "../lib/ball";
import { isRoomy } from "../lib/court";
import { site } from "../lib/content";
import { type Ball, clamp, FLIGHT, HIT, type Look, makeStadium, REVEAL } from "../lib/stadium";

const APPEAR = 0.18; // the arena comes out of the dark, dot by dot, in seconds
const rgb = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((n) => Number(n) / 255);

/** The name in the page's own lettering, as a grid of filled and empty pixels. */
const lettering = async (family: string) => {
  const font = `40px ${family}`;
  await Promise.race([document.fonts.load(font, site.name), new Promise((done) => setTimeout(done, 700))]).catch(() => {});
  const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!pen) throw new Error("no canvas");
  pen.font = font;
  const width = Math.ceil(pen.measureText(site.name).width) + 8;
  [pen.canvas.width, pen.canvas.height] = [width, 64];
  pen.font = font;
  pen.fillText(site.name, 4, 44);
  const { data } = pen.getImageData(0, 0, width, 64);
  const inked = (x: number, y: number) => data[(y * width + x) * 4 + 3] > 110;
  let [left, top, right, bottom] = [width, 64, 0, 0];
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < width; x++) if (inked(x, y)) [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
  return { wide: right - left + 1, tall: bottom - top + 1, on: (x: number, y: number) => inked(x + left, y + top) };
};

/**
 * The stadium fly-in follows one basketball. The camera comes in over the name on the arena's roof as the ball drops
 * past it, the light from the bounce runs across the court and up through the crowd, and the ball lands where the one
 * on the page is. The court it ends on is the page background. It plays when someone arrives (page.tsx decides that
 * before the first paint), and again from the "replay intro" button under the art. Any tap, scroll or key ends it.
 */
export default function Intro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let made: Promise<ReturnType<typeof makeStadium>> | null = null;
    let stop = () => {};

    const play = async () => {
      stop();
      const off = new AbortController();
      const opts = { signal: off.signal, passive: true };
      let frame = 0;
      let gone = 0;
      stop = () => {
        off.abort();
        cancelAnimationFrame(frame);
        clearTimeout(gone);
        delete root.dataset.intro;
      };
      root.dataset.intro = "on";
      scrollTo(0, 0);
      let done = false; // skipped, or landed
      for (const skip of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(skip, () => finish(), opts);
      const finish = () => {
        if (done) return;
        done = true;
        root.dataset.intro = "out";
        gone = window.setTimeout(stop, 600);
      };

      let stadium;
      try {
        made ??= lettering(getComputedStyle(canvas).fontFamily).then((name) => makeStadium(canvas, name));
        stadium = await made;
      } catch {
        if (!off.signal.aborted) stop(); // no graphics card: the page is simply there
        return;
      }
      if (off.signal.aborted) return;

      const { size, draw, above } = stadium;
      let look: Look;
      const fit = () => {
        const half = (document.querySelector<HTMLElement>(".column")?.offsetWidth ?? 672) / 2;
        const style = getComputedStyle(canvas);
        look = { ink: rgb(style.color), hot: rgb(style.caretColor), ground: rgb(style.outlineColor), half, roomy: isRoomy(innerWidth, half) };
        size(innerWidth, innerHeight, !look.roomy);
      };
      addEventListener("resize", fit, opts);
      fit();

      const ballAt = (t: number): Ball | null => {
        const to = pageBall.now;
        if (t < HIT) {
          const fall = t / HIT;
          const { x, y, foot, behind } = above(t, 260 * (1 - fall ** 1.8) + 5);
          return behind ? null : { x, y, r: foot * 5, spin: t * 9 };
        }
        // one long bounce, off the floor and onto the page
        const k = clamp((t - HIT) / (FLIGHT - HIT));
        const from = above(t, 5);
        if (!to) return { ...from, r: from.foot * 5 * (1 - k), spin: t * 9 };
        const mix = (a: number, b: number) => a + (b - a) * k * k * (3 - 2 * k);
        const hop = 4 * k * (1 - k);
        return { x: mix(from.x, to.x), y: mix(from.y, to.y) - hop * innerHeight * 0.26, r: mix(from.foot * 5, to.r) + hop * innerHeight * 0.045, spin: to.spin + (1 - k) * 9 };
      };

      let t = 0;
      let last = performance.now();
      const tick = (now: number) => {
        t += Math.min(0.05, (now - last) / 1000);
        last = now;
        // while the arena fades away, the ball stays on top of the page's own, so there's only ever one
        draw(Math.min(t, FLIGHT), ballAt(Math.min(t, FLIGHT)), look, clamp(t / APPEAR));
        if (t >= REVEAL) finish();
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    addEventListener("replay", play);
    if (root.dataset.intro === "wait") play();
    return () => {
      removeEventListener("replay", play);
      const playing = root.dataset.intro === "on";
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
