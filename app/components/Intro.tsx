"use client";

import { useEffect, useRef } from "react";
import { reel } from "../lib/ball";
import { house, isRoomy } from "../lib/court";
import { GRID, PX } from "../lib/dither";
import { ease, leather, makeSheet, onScreen, shape, type Box, type Grey } from "../lib/sheet";
import { stills, type StillName } from "../lib/stills";
import type { Bench } from "./review";

const LAND = 2.45; // seconds: the floor stops
const BARE = 1.85; // the last of the leather is gone, so the players can go behind the pictures
const PAGE = 2.75; // the page has taken over from the dots
const LONG = 3.3; // the lights are down
const PACE = 0.75; // the times above are the plan's, and it plays at this much of their speed: 4.4 s in all
const SKIP = 0.4; // what's left of it after a tap
const WAIT = 1500; // ms: not ready by then, and the page is simply there
const rgb = (s: string) => (s.match(/[\d.]+/g) ?? ["0", "0", "0"]).slice(0, 3).map(Number);

/** Any CSS colour, see-through ones too, as four numbers from 0 to 1. */
function seen(colour: string) {
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return [0, 0, 0, 0];
  c.fillStyle = colour;
  c.fillRect(0, 0, 1, 1);
  return [...c.getImageData(0, 0, 1, 1).data].map((n) => n / 255);
}

/** The page's words and its year of squares, each where it is on the page: see `Sheet.words` for what the colours mean. */
function readWords(page: HTMLElement, w: number, h: number, wide: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w * wide;
  canvas.height = h * wide;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("no canvas");
  c.fillStyle = "#000";
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.scale(wide, wide);
  c.globalCompositeOperation = "lighter";
  const body = getComputedStyle(document.body);
  const [ink, ground] = [body.color, body.backgroundColor];
  const range = document.createRange();
  const walk = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
  for (let node = walk.nextNode(); node; node = walk.nextNode()) {
    const [text, el] = [node.textContent ?? "", node.parentElement];
    if (!el || !text.trim() || el.closest(".chat, .hand, .sr-only") || !el.checkVisibility()) continue;
    const style = getComputedStyle(el);
    if (style.color === ground) continue; // dark words on an orange tag: they come with their tag
    const [r, , b] = rgb(style.color);
    const pixel = style.fontFamily.includes("Jersey");
    const tone = Math.round(255 * (style.color === ink || r - b > 100 ? 1 : 0.7));
    c.fillStyle = r - b > 100 ? `rgb(0 ${tone} 0)` : pixel ? `rgb(${tone} 0 0)` : `rgb(0 0 ${tone})`;
    c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    c.letterSpacing = style.letterSpacing === "normal" ? "0px" : style.letterSpacing;
    const up = Math.round(c.measureText("x").fontBoundingBoxAscent);
    // word by word, so each one sits exactly where the browser put it
    for (const word of text.matchAll(/\S+/g)) {
      range.setStart(node, word.index);
      range.setEnd(node, word.index + word[0].length);
      const [box] = range.getClientRects();
      if (box && box.width && box.top < h) c.fillText(word[0], box.left, box.top + up);
    }
  }
  for (const day of page.querySelectorAll<HTMLElement>(".days [data-level]")) {
    const box = day.getBoundingClientRect();
    c.fillStyle = `rgb(0 ${(Number(day.dataset.level) / 4) * 255} 0)`;
    c.fillRect(box.left, box.top, box.width - 2, box.height - 2); // the gap between two squares is part of each
  }
  return canvas;
}

/**
 * The mask that lets the page through one dot at a time: `step` of every 16 dots are open, in the order of the pattern
 * everything here is printed with. The pictures are open from the start, because their dots are already the page's own.
 */
function mask(step: number, left: number, top: number, pictures: Box[]) {
  const holes = GRID.flatMap((v, i) =>
    (v / 255) * 16 < step ? [`conic-gradient(from 270deg at ${PX}px ${PX}px, #000 25%, #0000 0) ${(i & 3) * PX - left}px ${(i >> 2) * PX - top}px / ${PX * 4}px ${PX * 4}px`] : [],
  );
  return [...holes, ...pictures.map((p) => `linear-gradient(#000 0 0) ${p.x - left}px ${p.y - top}px / ${p.w}px ${p.h}px no-repeat`)].join(",");
}

/**
 * The way in: a basketball with its seams facing you opens out flat, like a globe into a map. The seams were the lines of
 * a court, and the page is on its floor, coming into focus as it grows to its real size. It's all one drawing, printed in
 * the page's own dots (sheet.ts). It plays when someone arrives (page.tsx decides that before the first paint) and from
 * the "replay intro" button. Any tap, scroll or key plays what's left in a moment.
 */
export default function Intro({ stills: names }: { stills: StillName[] }) {
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let stop = () => {};

    const play = async (asked?: Event) => {
      stop();
      const page = document.querySelector<HTMLElement>(".column");
      const art = [...document.querySelectorAll<HTMLElement>("main > .stage canvas, .story .tiles canvas")];
      const court = document.querySelector<HTMLElement>(".court");
      if (!page || !court || art.length !== names.length + 1) return void delete root.dataset.intro;
      if (location.hash.length > 1) location.hash = ""; // it ends on the front page, so it starts there
      const off = new AbortController();
      const opts = { signal: off.signal, passive: true };
      const canvas = document.createElement("canvas");
      const bench: Bench = (process.env.NODE_ENV === "development" && asked instanceof CustomEvent && asked.detail) || {};
      if (bench.at !== undefined) root.dataset.bench = "held";
      let frame = 0;
      let sheet: ReturnType<typeof makeSheet> | null = null;
      stop = () => {
        off.abort();
        cancelAnimationFrame(frame);
        page.style.removeProperty("mask");
        root.style.removeProperty("--court");
        root.style.removeProperty("--lights");
        house.lights = house.show = null;
        house.paint?.();
        sheet?.end();
        canvas.remove();
        delete root.dataset.intro;
        if (process.env.NODE_ENV === "development") {
          delete root.dataset.bench;
          dispatchEvent(new Event("introend"));
        }
      };
      root.style.removeProperty("--hop");
      root.dataset.filmed = ""; // this is its entrance, so the page skips its own
      root.dataset.intro = "wait";
      scrollTo({ top: 0, behavior: "instant" });

      const begun = performance.now();
      await document.fonts.ready;
      while (!off.signal.aborted && !reel.grey && performance.now() - begun < WAIT) await new Promise(requestAnimationFrame);
      if (off.signal.aborted) return;
      if (!reel.grey || performance.now() - begun > WAIT) return stop();

      const [w, h, sharp] = [court.offsetWidth, court.offsetHeight, devicePixelRatio];
      const roomy = isRoomy(w, page.offsetWidth / 2);
      const snap = (n: number) => Math.round(n * sharp) / sharp; // the browser puts boxes on whole pixels
      const column = page.getBoundingClientRect();
      const [left, top] = [snap(column.left), snap(column.top)];
      const pictures = art.map((one): Box => {
        const box = one.getBoundingClientRect();
        const [x, y] = [snap(box.left), snap(box.top)];
        return { x, y, w: snap(box.right) - x, h: snap(box.bottom) - y };
      });
      const greys = names.map((name, i): Grey | null => {
        const [gw, gh] = [Math.floor(art[i + 1].clientWidth / PX), Math.floor(art[i + 1].clientHeight / PX)];
        const pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
        if (!pen || !gw || !gh) return null;
        [pen.canvas.width, pen.canvas.height] = [gw, gh];
        pen.fillStyle = "#000";
        pen.fillRect(0, 0, gw, gh);
        stills[name](pen, gw, gh);
        return { w: gw, h: gh, data: pen.getImageData(0, 0, gw, gh).data };
      });
      try {
        const style = getComputedStyle(art[0]);
        const lined = getComputedStyle(court);
        const day = root.dataset.theme === "home";
        const unit = (s: string) => rgb(s).map((n) => n / 255);
        const wide = w > 2000 ? 1 : 2;
        const word = unit(getComputedStyle(document.body).color);
        const link = seen(getComputedStyle(root).getPropertyValue("--accent")).slice(0, 3);
        const colours = { ink: unit(style.color), hot: unit(style.caretColor), pane: seen(style.backgroundColor), line: unit(lined.color), paint: unit(lined.caretColor), word, link, dark: word };
        sheet = makeSheet(canvas, { w, h, half: column.width / 2, sharp, words: readWords(page, w, h, wide), wide, pictures, colours, day });
      } catch {
        stop(); // no graphics card: the page is simply there
        if (asked) dispatchEvent(new Event("nointro")); // but someone who pressed the button hears why
        return;
      }
      canvas.addEventListener("webglcontextlost", () => stop(), opts);
      addEventListener("resize", () => stop(), opts);
      layer.current?.append(canvas);

      let t = bench.from ?? 0;
      const each = (bench.each ?? 1 / 30) * PACE; // as often as the page redraws its own pictures: any faster and their dots flicker as they grow
      let rate = PACE * (bench.rate ?? 1);
      let last = 0;
      let open = -1;
      let played: number | null = null; // the game has got this far
      /** Everyone on the floor, where the floor is right now. */
      const people = (at: number, seconds: number) => {
        const { s, c } = shape(at, { w, h });
        const bright = 1 - ease(at, LAND, LONG);
        house.show = { place: (x, y) => onScreen(x, y, s, c), size: s, bare: leather(at) <= 0.4, bright, arrived: Math.max(0, Math.min(1, (at - LAND) / (PAGE - LAND))) };
        if (played === null) house.warm?.();
        root.style.setProperty("--lights", String(bright));
        house.play?.(seconds);
      };
      const show = (seconds: number) => {
        const landed = t >= LAND;
        const step = landed ? Math.min(16, Math.floor(((t - LAND) / (PAGE - LAND)) * 16)) : 0;
        if (landed && step !== open) {
          open = step;
          page.style.mask = step < 16 ? mask(step, left, top, pictures) : "none";
        } else if (!landed) open = -1;
        const part = t >= PAGE ? "up" : landed ? "land" : t >= BARE ? "bare" : "on";
        if (root.dataset.intro !== part) root.dataset.intro = part;
        if (landed) {
          const lights = 1 - ease(t, PAGE, LONG);
          if (lights !== house.lights) {
            house.lights = lights;
            house.paint?.();
          }
          root.style.setProperty("--court", String(roomy ? Math.min(1, (t - LAND) / (PAGE - LAND)) : 1));
        }
        const drawn = each ? Math.floor(t / each + 0.001) * each : t;
        people(landed ? t : drawn, seconds);
        played = t;
        sheet?.draw(landed ? t : drawn, [reel.grey, ...greys], landed, step / 16, bench.late ? 1 : 0);
      };
      const tick = (now: number) => {
        const gone = Math.min(0.05, last ? (now - last) / 1000 : 0);
        t += gone * rate;
        last = now;
        if (bench.at !== undefined) t = bench.at;
        if (t >= LONG) return stop();
        // the game keeps its own pace while the rest hurries, and stands still when a moment is held
        show(bench.at !== undefined ? (t - (played ?? t)) / PACE : gone * (bench.rate ?? 1));
        frame = requestAnimationFrame(tick);
      };
      const hurry = () => {
        if (rate > 1) return;
        rate = Math.max(1, (LONG - t) / SKIP);
        root.style.setProperty("--hop", `${0.45 / rate}s`); // lil jeff hurries too, or he'd still be on his way up at the end
      };
      for (const skip of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(skip, hurry, opts);
      frame = requestAnimationFrame(tick);
    };

    if (process.env.NODE_ENV === "development") import("./review").then(({ review }) => review());
    addEventListener("replay", play);
    if (root.dataset.intro === "wait") play();
    return () => {
      removeEventListener("replay", play);
      const playing = !!root.dataset.intro;
      stop();
      if (playing) root.dataset.intro = "wait"; // so the next mount can pick it up
    };
  }, [names]);

  return (
    <>
      <div className="sheet" aria-hidden="true" ref={layer} />
      <div className="intro" aria-hidden="true" />
    </>
  );
}
