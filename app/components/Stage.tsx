"use client";

import { useEffect, useRef } from "react";
import Music from "./Music";
import Replay from "./Replay";
import { GRID, inks, print, PX } from "../lib/dither";
import { Ball, hoop, scenes, setPaper, show as drawScene, type SceneName } from "../lib/scenes";

const DISSOLVE = 0.4;
const TURN = 4500; // ms per scene when they play by themselves

const isScene = (s: string | undefined): s is SceneName => s === "ball" || (!!s && s in scenes);

/** The pixel art. `only` pins it to one scene, with no controls. */
export default function Stage({ only }: { only?: SceneName }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRef = useRef<HTMLParagraphElement>(null);
  const shootRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const caption = captionRef.current;
    const out = canvas?.getContext("2d");
    const buffer = document.createElement("canvas");
    const pen = buffer.getContext("2d", { willReadFrequently: true });
    if (!canvas || !caption || !out || !pen) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const touch = matchMedia("(pointer: coarse)");
    const IDLE = touch.matches ? "tap to shoot" : "click to shoot";
    const ball = new Ball();
    // tell the court behind the page, so it can celebrate
    ball.onScore = (x, y) => {
      const box = canvas.getBoundingClientRect();
      dispatchEvent(new CustomEvent("swish", { detail: { x: box.left + x * PX, y: box.top + y * PX } }));
    };
    let w = 0;
    let h = 0;
    let now: SceneName = only ?? "ball";
    let before: SceneName = now;
    let changed = -9;
    let aim: number | null = null;
    let frame = 0;
    let last = 0;
    let visible = true;
    let leave = 0;
    let done = 0;
    let beat = 0;
    let stop = 0;
    let fact = 0;
    let hello = Infinity; // when the welcome starts
    let bow = 0;
    let quiet = 0; // no scenes until then, so a shot can finish
    let hold: { scene: SceneName; until: number } | null = null;

    const seconds = () => performance.now() / 1000;
    // the ball has a clock of its own, so it doesn't leap when the page was hidden
    let clock = 0;
    let wound = seconds();
    const wind = () => {
      const real = seconds();
      clock += Math.min(0.1, real - wound);
      wound = real;
    };

    const shade = (name: SceneName, t: number) => {
      pen.fillStyle = "#000";
      pen.fillRect(0, 0, w, h);
      if (name === "ball") ball.draw(pen, w, h, still.matches ? t : clock, aim);
      else drawScene(name, pen, w, h, name === "welcome" ? Math.max(0, seconds() - hello) : t);
      return pen.getImageData(0, 0, w, h).data;
    };

    const paint = () => {
      if (!w || !h) return;
      wind();
      const t = still.matches ? 4.3 : seconds();
      const k = still.matches ? 1 : (seconds() - changed) / DISSOLVE;
      const colours = inks(canvas);
      setPaper(colours.ink[1] < 128);
      const a = shade(now, t);
      const b = k < 1 ? shade(before, t) : a;
      if (before === "welcome" && now === "ball" && k < 1) {
        // the ball has landed, and its picture spreads out from there
        const { x: cx, floor } = hoop(w, h);
        const reach = ((seconds() - changed) / DISSOLVE) * (w * 1.1);
        return void print(out, w, h, colours, (x, y) => (Math.hypot(x - cx, (y - floor) * 1.4) + (GRID[((y >> 1) & 3) * 4 + ((x >> 1) & 3)] / 255) * w * 0.2 < reach + 24 ? a : b));
      }
      // blocks of 4 dots flip from the old scene to the new one
      print(out, w, h, colours, (x, y) => (GRID[((y >> 2) & 3) * 4 + ((x >> 2) & 3)] / 255 < k ? a : b));
    };

    const tick = (ms: number) => {
      frame = requestAnimationFrame(tick);
      if (ms - last < 30) return;
      last = ms;
      paint();
      if (now === "ball" && caption.dataset.idle === "1") {
        const text = ball.made ? `${ball.made} for ${ball.made}` : IDLE;
        if (caption.textContent !== text) caption.textContent = text;
      }
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (still.matches) paint();
      else if ((visible || document.documentElement.dataset.intro) && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const show = (name: SceneName, text: string | null) => {
      if (name !== now) {
        before = now;
        now = name;
        changed = seconds();
      }
      if (canvas.parentElement) canvas.parentElement.dataset.now = name;
      // lil jeff is up as long as the words are, and gets a moment to go back to his own place
      const root = document.documentElement;
      if (!only && name === "welcome") {
        clearTimeout(bow);
        root.dataset.welcome = "on";
      } else if (!only && root.dataset.welcome === "on") {
        root.dataset.welcome = "over";
        bow = window.setTimeout(() => delete root.dataset.welcome, 300);
      }
      canvas.parentElement?.setAttribute("aria-disabled", String(name !== "ball" && !touch.matches));
      caption.dataset.idle = text === null ? "1" : "0";
      caption.textContent = text ?? (ball.made ? `${ball.made} for ${ball.made}` : still.matches ? "" : IDLE);
      if (still.matches) paint();
    };
    // an open project keeps its own scene
    const rest = () => {
      if (only) return show(only, "");
      if (hold && seconds() < hold.until) return show(hold.scene, "");
      const panel = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
      const scene = panel?.dataset.panelScene;
      show(isScene(scene) ? scene : "ball", isScene(scene) ? "" : null);
    };

    const over = (e: Event) => {
      if (only || hold?.scene === "welcome" || document.documentElement.dataset.intro) return; // a pointer that happens to be there doesn't cut the way in short
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-caption]") : null;
      clearTimeout(leave);
      if (!el) {
        leave = window.setTimeout(rest, 250);
        return;
      }
      const scene = el.dataset.scene;
      // a project says it on its own picture, right where the pointer is
      show(isScene(scene) ? scene : now, el.matches(".panel .tile") ? "" : (el.dataset.caption ?? ""));
    };
    // Fingers can't hover, so on touch screens the front page's scenes take turns, each with its name.
    const tour = window.setInterval(() => {
      if (!touch.matches || only || still.matches || !visible || document.hidden || location.hash.length > 1) return;
      if (document.documentElement.dataset.intro || seconds() < quiet || (hold && seconds() < hold.until)) return;
      const sights = new Map<SceneName, [string, string]>();
      for (const el of document.querySelectorAll<HTMLElement>("main > p [data-scene], .story [data-scene]")) {
        const scene = el.dataset.scene;
        if (isScene(scene) && scene !== "ball" && !sights.has(scene)) sights.set(scene, [el.querySelector("b")?.textContent ?? [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent?.trim())?.textContent?.trim() ?? "", el.dataset.caption ?? ""]);
      }
      const stops = [...sights];
      // the hoop for two beats, then two scenes, then the hoop again
      beat = (beat + 1) % 4;
      if (beat < 2 || !stops.length) return show("ball", null);
      const [scene, [name, line]] = stops[stop++ % stops.length];
      show(scene, name);
      // then the fact a mouse would see by pointing at the name
      clearTimeout(fact);
      fact = window.setTimeout(() => now === scene && caption.textContent === name && show(scene, line), TURN * 0.4);
    }, TURN);
    const move = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const inside = e.clientX > box.left && e.clientX < box.right && e.clientY > box.top - 40 && e.clientY < box.bottom + 40;
      aim = inside ? (e.clientX - box.left) / PX : null;
    };

    const size = new ResizeObserver(([entry]) => {
      w = Math.floor(entry.contentRect.width / PX);
      h = Math.floor(entry.contentRect.height / PX);
      canvas.width = buffer.width = w;
      canvas.height = buffer.height = h;
      paint();
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    const theme = new MutationObserver(() => paint());

    shootRef.current = () => {
      if (still.matches) return;
      if (hold?.scene === "welcome") return;
      // on a phone's front page the scenes take turns by themselves, so a tap brings the hoop back
      if (touch.matches && now !== "ball" && location.hash.length < 2) {
        beat = 0;
        clearTimeout(leave);
        show("ball", null);
      }
      // anywhere else, the scene that's showing stays
      if (now !== "ball") return;
      quiet = seconds() + 9;
      ball.shoot(clock);
    };
    size.observe(canvas);
    seen.observe(canvas);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const off = new AbortController();
    const opts = { signal: off.signal, passive: true };
    document.addEventListener("pointerover", over, opts);
    document.addEventListener("focusin", over, opts);
    document.addEventListener("pointermove", move, opts);
    document.addEventListener("visibilitychange", run, opts);
    window.addEventListener(
      "hashchange",
      () => {
        hold = null; // a new page has its own scene
        rest();
      },
      opts,
    );
    // the chat asks for a scene while lil jeff talks
    window.addEventListener(
      "say",
      (e) => {
        if (!(e instanceof CustomEvent) || !isScene(e.detail.scene)) return;
        hold = { scene: e.detail.scene, until: seconds() + e.detail.seconds };
        if (e.detail.scene === "welcome") hello = e.detail.wait ? Infinity : seconds();
        clearTimeout(leave);
        rest();
        clearTimeout(done);
        done = window.setTimeout(
          () => {
            if (hold?.scene === "welcome") ball.land();
            hold = null;
            rest();
          },
          e.detail.seconds * 1000,
        );
      },
      opts,
    );
    still.addEventListener("change", run, opts);
    rest();
    run();

    return () => {
      off.abort();
      size.disconnect();
      seen.disconnect();
      theme.disconnect();
      clearTimeout(leave);
      clearTimeout(done);
      clearTimeout(fact);
      clearInterval(tour);
      cancelAnimationFrame(frame);
      clearTimeout(bow);
      if (!only) delete document.documentElement.dataset.welcome;
    };
  }, [only]);

  if (only) {
    return (
      <div className="stage" aria-hidden="true">
        <div className="art">
          <canvas ref={canvasRef} />
        </div>
        <p ref={captionRef} />
      </div>
    );
  }
  return (
    <div className="stage" data-kind="hoop">
      <button type="button" aria-label="Shoot the basketball" onClick={() => shootRef.current()}>
        <canvas ref={canvasRef} />
        {/* where lil jeff doesn't stand on this picture, he comes up behind it just to say hello */}
        <span className="peek" aria-hidden="true">
          <span className="jeff" />
        </span>
      </button>
      <div className="under-art">
        <p ref={captionRef} aria-hidden="true" />
        <Replay />
        <Music />
      </div>
    </div>
  );
}
