"use client";

import { useEffect, useRef } from "react";
import { pageBall } from "../lib/ball";
import { isRoomy } from "../lib/court";
import { site } from "../lib/content";
import { type Ball, clamp, FLIGHT, HIT, type Look, makeStadium, REVEAL } from "../lib/stadium";
import { walker } from "../lib/walk";

const APPEAR = 0.15; // the tunnel comes out of the dark, dot by dot, in seconds
const rgb = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((n) => Number(n) / 255);

/**
 * The way in, filmed from behind him: he comes out of the players' tunnel into a dark arena, the crowd's wristbands spell
 * his first name over the last name on his back, and he throws the ball up. It lights the court where it lands, then
 * bounces to where the one on the page is. The court it ends on is the page background. It plays when someone arrives
 * (page.tsx decides that before the first paint), and again from the "replay intro" button under the art. Any tap,
 * scroll or key ends it.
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
        made ??= (async () => {
          const family = getComputedStyle(canvas).fontFamily;
          const [first, last] = site.name.split(" ");
          await Promise.race([document.fonts.load(`60px ${family}`, last), new Promise((done) => setTimeout(done, 700))]).catch(() => {});
          return makeStadium(canvas, first, walker(last.toUpperCase(), family));
        })();
        stadium = await made;
      } catch {
        if (!off.signal.aborted) stop(); // no graphics card: the page is simply there
        return;
      }
      if (off.signal.aborted) return;

      const { size, draw, spot, thrown } = stadium;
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
        if (t < HIT) return thrown(t);
        // one long bounce, off the floor and onto the page
        const k = clamp((t - HIT) / (FLIGHT - HIT));
        const from = spot(t, [0, 0, 5]);
        if (!to) return { x: from.x, y: from.y, r: from.foot * 5 * (1 - k), spin: t * 9 };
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
