"use client";

import { useEffect, useRef } from "react";
import { pageBall } from "../lib/ball";
import { Burst, END, sheet, SWISH } from "../lib/burst";
import { site } from "../lib/content";

const AIM = 0.88; // seconds in: the paper is still again, so there is time to read the page
const LEAVE = 0.4; // seconds it takes to go when someone skips it

/** Shows a circle of an element, or everything but a circle, measured in the window. */
const circle = (el: HTMLElement, at: { x: number; y: number; r: number } | null, inside = true) => {
  if (!at) {
    el.style.removeProperty("mask");
    el.style.removeProperty("mask-clip");
    return;
  }
  const box = el.getBoundingClientRect();
  const [from, to] = inside ? ["#000", "transparent"] : ["transparent", "#000"];
  el.style.mask = `radial-gradient(circle at ${Math.round(at.x - box.left)}px ${Math.round(at.y - box.top)}px, ${from} ${Math.round(at.r)}px, ${to} ${Math.round(at.r) + 1}px)`;
  el.style.maskClip = "no-clip"; // what hangs out of the column shows too
};

/**
 * The opening: the ball comes through his resume and the paper's dots become the page (lib/burst.ts). It plays when
 * someone arrives (page.tsx decides that before the first paint), and again from the "replay intro" button under the
 * art. Any tap, scroll or key ends it.
 */
export default function Intro() {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const paper = paperRef.current;
    if (!box || !canvas || !paper) return;
    let burst: Burst | null = null;
    let stop = () => {};
    let gone = false;
    const print = new Image(); // the same paper, for the canvas to read

    const play = async () => {
      stop();
      let off = new AbortController();
      stop = () => off.abort();
      const mine = off;
      try {
        if (!print.src) print.src = sheet();
        await Promise.all([print.decode(), document.fonts.ready]);
        if (gone || mine.signal.aborted) return;
        burst ??= new Burst(canvas, print);
        if (!(await burst.prepare())) burst.size();
        if (gone || mine.signal.aborted) return;
      } catch {
        burst = null;
        if (!gone) delete root.dataset.intro; // this browser can't draw it, so straight to the page
        return;
      }
      const film = burst;
      off = mine;
      const pages = [...document.querySelectorAll<HTMLElement>(".column, .tabs")];
      let frame = 0;
      let last = performance.now();
      let t = 0;
      let left: { x: number; y: number; k: number } | null = null;

      const lay = () => {
        const { x, y, w, h } = film.sheet;
        paper.style.cssText = `inset:${y}px auto auto ${x}px;margin:0;width:${w}px;height:${h}px`;
      };
      const finish = () => {
        mine.abort();
        cancelAnimationFrame(frame);
        for (const page of pages) circle(page, null);
        circle(box, null);
        delete box.dataset.late;
        delete root.dataset.intro;
      };
      const draw = (now: number) => {
        const step = Math.min(0.05, Math.max(0, now - last) / 1000);
        last = now;
        if (left) {
          // skipped: the page opens from where they tapped
          left.k += step / LEAVE;
          if (left.k >= 1) return finish();
          circle(box, { ...left, r: left.k ** 1.6 * Math.hypot(innerWidth, innerHeight) }, false);
        } else {
          t += step;
          if (t >= END) return finish();
          if (t >= AIM) film.aim(pageBall.now);
          const at = film.paperAt(t);
          paper.style.translate = `${at.dx}px ${at.dy}px`;
          if (at.r) paper.style.mask = `radial-gradient(circle at ${at.x}px ${at.y}px, transparent ${at.r}px, #000 ${at.r + 1}px)`;
          if (t > SWISH) box.dataset.late = ""; // too late to be worth skipping
          for (const page of pages) circle(page, film.reveal(t));
        }
        film.draw(t, pageBall.now);
        frame = requestAnimationFrame(draw);
      };
      const skip = (e: Event) => {
        if (left) return;
        left = e instanceof PointerEvent ? { x: e.clientX, y: e.clientY, k: 0 } : { x: innerWidth / 2, y: innerHeight / 2, k: 0 };
        for (const page of pages) circle(page, null);
        root.dataset.intro = "out";
      };

      const opts = { signal: mine.signal, passive: true };
      addEventListener("resize", () => (film.size(), lay()), opts);
      canvas.addEventListener("webglcontextlost", finish, opts);
      for (const name of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(name, skip, opts);
      scrollTo(0, 0);
      lay();
      film.draw(0, null);
      root.dataset.intro = "on";
      frame = requestAnimationFrame((now) => ((last = now), draw(now)));
      stop = () => {
        mine.abort();
        cancelAnimationFrame(frame);
      };
    };
    addEventListener("replay", play);
    if (root.dataset.intro === "wait") void play();
    return () => {
      gone = true;
      removeEventListener("replay", play);
      stop();
      for (const page of document.querySelectorAll<HTMLElement>(".column, .tabs")) circle(page, null);
      if (root.dataset.intro === "on") root.dataset.intro = "wait"; // so the next mount can pick it up
      else if (root.dataset.intro === "out") delete root.dataset.intro;
    };
  }, []);

  return (
    <div className="intro" aria-hidden="true" ref={boxRef}>
      <canvas ref={canvasRef} />
      <div className="paper" ref={paperRef} />
      <p>
        <span className="keys">{site.skip.click}</span>
        <span className="taps">{site.skip.tap}</span>
      </p>
    </div>
  );
}
