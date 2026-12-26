"use client";

import { useEffect, useRef } from "react";
import Music from "./Music";
import Replay from "./Replay";
import { pageBall } from "../lib/ball";
import { Ball, scenes, setPaper, type SceneName } from "../lib/scenes";

const PX = 2; // one art pixel = 2 CSS pixels
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => ((n + 0.5) / 16) * 255);
const DISSOLVE = 0.4;
const TURN = 4500; // ms per scene when they play by themselves

const rgb = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number);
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
    let quiet = 0; // no scenes until then, so a shot can finish
    let hold: { scene: SceneName; until: number } | null = null;

    const seconds = () => performance.now() / 1000;

    const shade = (name: SceneName, t: number) => {
      pen.fillStyle = "#000";
      pen.fillRect(0, 0, w, h);
      if (name === "ball") ball.draw(pen, w, h, t, aim);
      else scenes[name](pen, w, h, t);
      return pen.getImageData(0, 0, w, h).data;
    };

    const paint = () => {
      if (!w || !h) {
        if (!only) pageBall.now = null;
        return;
      }
      const t = still.matches ? 4.3 : seconds();
      const k = still.matches ? 1 : (seconds() - changed) / DISSOLVE;
      const style = getComputedStyle(canvas);
      const ink = rgb(style.color);
      const hot = rgb(style.caretColor);
      setPaper(ink[1] < 128);
      const a = shade(now, t);
      const b = k < 1 ? shade(before, t) : a;
      const img = out.createImageData(w, h);
      for (let y = 0, i = 0; y < h; y++)
        for (let x = 0; x < w; x++, i += 4) {
          const limit = BAYER[(y & 3) * 4 + (x & 3)];
          // blocks of 4 art pixels flip from the old scene to the new one
          const flip = BAYER[((y >> 2) & 3) * 4 + ((x >> 2) & 3)] / 255;
          const src = flip < k ? a : b;
          const accent = src[i + 1] > src[i];
          if (Math.max(src[i], src[i + 1]) <= limit) continue;
          const c = accent ? hot : ink;
          img.data[i] = c[0];
          img.data[i + 1] = c[1];
          img.data[i + 2] = c[2];
          img.data[i + 3] = 255;
        }
      out.putImageData(img, 0, 0);
      if (only) return;
      const box = now === "ball" ? canvas.getBoundingClientRect() : null;
      const at = ball.spot;
      pageBall.now = box ? { x: box.left + at.x * PX, y: box.top + at.y * PX, r: at.r * PX, spin: at.spin } : null;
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
      else if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const show = (name: SceneName, text: string | null) => {
      if (name !== now) {
        before = now;
        now = name;
        changed = seconds();
      }
      if (canvas.parentElement) canvas.parentElement.dataset.now = name;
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
      if (only) return;
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-caption]") : null;
      clearTimeout(leave);
      if (!el) {
        leave = window.setTimeout(rest, 250);
        return;
      }
      const scene = el.dataset.scene;
      show(isScene(scene) ? scene : now, el.dataset.caption ?? "");
    };
    // Fingers can't hover, so on touch screens the front page's scenes take turns, each with its name.
    const tour = window.setInterval(() => {
      if (!touch.matches || only || still.matches || !visible || document.hidden || location.hash.length > 1) return;
      if (document.documentElement.dataset.intro || seconds() < quiet || (hold && seconds() < hold.until)) return;
      const sights = new Map<SceneName, [string, string]>();
      for (const el of document.querySelectorAll<HTMLElement>("main > p [data-scene], .story [data-scene]")) {
        const scene = el.dataset.scene;
        if (isScene(scene) && scene !== "ball" && !sights.has(scene)) sights.set(scene, [[...el.childNodes].find((n) => n.nodeType === 3 && n.textContent?.trim())?.textContent?.trim() ?? "", el.dataset.caption ?? ""]);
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
      // on a phone's front page the scenes take turns by themselves, so a tap brings the hoop back
      if (touch.matches && now !== "ball" && location.hash.length < 2) {
        beat = 0;
        clearTimeout(leave);
        show("ball", null);
      }
      // anywhere else, the scene that's showing stays
      if (now !== "ball") return;
      quiet = seconds() + 9;
      ball.shoot(seconds());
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
    window.addEventListener("hashchange", rest, opts);
    // the chat asks for a scene while lil jeff talks
    window.addEventListener(
      "say",
      (e) => {
        if (!(e instanceof CustomEvent) || !isScene(e.detail.scene)) return;
        hold = { scene: e.detail.scene, until: seconds() + e.detail.seconds };
        clearTimeout(leave);
        rest();
        clearTimeout(done);
        done = window.setTimeout(rest, e.detail.seconds * 1000 + 50);
      },
      opts,
    );
    still.addEventListener("change", run, opts);
    rest();
    run();

    return () => {
      if (!only) pageBall.now = null;
      off.abort();
      size.disconnect();
      seen.disconnect();
      theme.disconnect();
      clearTimeout(leave);
      clearTimeout(done);
      clearTimeout(fact);
      clearInterval(tour);
      cancelAnimationFrame(frame);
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
      </button>
      <div className="under-art">
        <p ref={captionRef} aria-hidden="true" />
        <Replay />
        <Music />
      </div>
    </div>
  );
}
