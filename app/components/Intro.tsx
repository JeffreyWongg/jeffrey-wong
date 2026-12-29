"use client";

import { useEffect, useRef } from "react";
import { pageBall } from "../lib/ball";
import { site } from "../lib/content";
import { END, Flight } from "../lib/flight";

const WIPE = 0.55; // seconds for the page to come through at the end

/**
 * The fly-in: the ball leaves through a night city, through the name in the sky, into the arena and through the hoop,
 * and lands where the ball on the page is. The court it ends on is the page background. It plays when someone arrives
 * (page.tsx decides that before the first paint), and again from the "fly in" button under the art. Any tap, scroll or key
 * ends it.
 */
export default function Intro() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let flight: Flight | null = null;
    let stop = () => {};

    const play = () => {
      stop();
      try {
        flight ??= new Flight(canvas, site.name);
        flight.size();
        flight.draw(0, null);
      } catch {
        flight = null;
        delete root.dataset.intro; // this browser can't draw it, so straight to the page
        return;
      }
      const film = flight;
      const off = new AbortController();
      let frame = 0;
      let last = performance.now();
      let flying = 0;
      let wipe = 0;
      let from: { x: number; y: number } | null = null;

      const land = () => {
        if (wipe) return;
        wipe = 0.001;
        root.dataset.intro = "out";
      };
      const done = () => {
        off.abort();
        cancelAnimationFrame(frame);
        film.rest();
        delete root.dataset.intro;
      };
      const draw = (now: number) => {
        const step = Math.min(0.1, Math.max(0, now - last) / 1000);
        last = now;
        flying += step;
        if (flying >= END) land();
        if (wipe) wipe += step / WIPE;
        if (wipe >= 1) return done();
        film.draw(flying, pageBall.now, wipe * wipe, from ?? pageBall.now);
        frame = requestAnimationFrame(draw);
      };
      const skip = (e: Event) => {
        if (e instanceof PointerEvent) from ??= { x: e.clientX, y: e.clientY };
        else if (!wipe) from = { x: innerWidth / 2, y: innerHeight / 2 };
        land();
      };

      const opts = { signal: off.signal, passive: true };
      addEventListener("resize", () => film.size(), opts);
      canvas.addEventListener("webglcontextlost", done, opts);
      for (const name of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(name, skip, opts);
      root.dataset.intro = "on";
      scrollTo(0, 0);
      frame = requestAnimationFrame(draw);
      stop = () => {
        off.abort();
        cancelAnimationFrame(frame);
      };
    };
    addEventListener("replay", play);
    if (root.dataset.intro === "wait") play();
    return () => {
      removeEventListener("replay", play);
      stop();
      if (root.dataset.intro === "on") root.dataset.intro = "wait"; // so the next mount can pick it up
      else if (root.dataset.intro === "out") delete root.dataset.intro;
    };
  }, []);

  return (
    <div className="intro" aria-hidden="true">
      <canvas ref={canvasRef} />
      <p>
        <span className="keys">{site.skip.click}</span>
        <span className="taps">{site.skip.tap}</span>
      </p>
    </div>
  );
}
