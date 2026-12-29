"use client";

import { useEffect, useRef } from "react";
import { pageBall } from "../lib/ball";
import { isRoomy } from "../lib/court";
import { site } from "../lib/content";
import { type Ball, clamp, FLIGHT, HIT, type Lit, type Look, makeStadium, OPEN } from "../lib/stadium";
import { walker } from "../lib/walk";

const APPEAR = 0.15; // the tunnel comes out of the dark, dot by dot, in seconds
const SPREAD = 1.5; // the light from the ball crosses the page
const SKIP = 0.4; // the same from a tap, for anyone in a hurry
const rgb = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map((n) => Number(n) / 255);

/**
 * The way in, filmed from behind him: he comes out of the players' tunnel into a dark arena, the crowd's wristbands spell
 * his first name over the last name on his back, and he throws the ball up. It lights the court where it lands, then
 * bounces to where the one on the page is. The court it ends on is the page background. Then the light spreads out from
 * the ball, so the picture and the name come first and the rest of the page after them. It plays when someone arrives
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

    const play = async (asked?: Event) => {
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
      let light: { x: number; y: number; from: number; long: number } | null = null; // skipped, or landed
      const finish = (x: number, y: number, long: number) => {
        if (light) return;
        light = { x, y, from: performance.now(), long };
        root.dataset.intro = "out";
        gone = window.setTimeout(stop, long * 1000 + 300);
      };
      for (const skip of ["pointerdown", "keydown", "wheel", "touchmove"])
        addEventListener(skip, (e) => finish(...(e instanceof MouseEvent ? [e.clientX, e.clientY] : [innerWidth / 2, innerHeight / 3]) as [number, number], SKIP), opts);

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
        if (asked) dispatchEvent(new Event("nointro")); // but someone who pressed the button hears why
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
        let ball = ballAt(Math.min(t, FLIGHT));
        if (t >= OPEN && !light) {
          const at = ball ?? { x: innerWidth / 2, y: innerHeight / 3 };
          finish(at.x, at.y, SPREAD);
          dispatchEvent(new CustomEvent("swish", { detail: { x: at.x, y: at.y } })); // the players beside the page saw it too
        }
        let lit: Lit | null = null;
        if (light) {
          const { x, y, from, long } = light;
          const k = clamp((now - from) / 1000 / long);
          const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.35;
          const natural = long === SPREAD;
          // slow over the picture and the name, then away
          lit = { x, y, r: Math.max(1, reach * (natural ? k * k * (1.9 - 0.9 * k) : k * (2 - k))), fade: natural ? 1 - k * 0.7 : 0.9 * (1 - k) };
          // from here the page's own ball takes over
          if (ball && (natural ? lit.r * 0.84 - 36 > ball.r : Math.hypot(ball.x - x, ball.y - y) < lit.r)) ball = null;
          if (k >= 1) return stop();
        }
        draw(Math.min(t, FLIGHT), ball, look, clamp(t / APPEAR), lit);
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
