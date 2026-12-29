"use client";

import { useEffect } from "react";
import { capture, hold, morph, ready, release, settle, warm, type Pair } from "../lib/morph";

const body = () => document.querySelectorAll("main > :not(.chat), .column > footer");
const seen = (el: Element | null | undefined) => (el?.checkVisibility() ? el.getBoundingClientRect() : null);
const named = (hash: string) => (hash.length > 1 ? document.getElementById(hash.slice(1)) : null);

/** Only the words of a name, without the icon or trophies beside them. */
const words = (el: Element | null | undefined) => {
  const text = [...(el?.childNodes ?? [])].find((node) => node instanceof Text && node.data.trim());
  if (!el || !text) return seen(el);
  const range = document.createRange();
  range.selectNodeContents(text);
  return range.getBoundingClientRect();
};

/** Where a page lives on the screen: its picture and its name, either on its own page or in the list that leads to it. */
const spot = (slug: string) => {
  const own = named(slug)?.checkVisibility() ? named(slug) : null;
  if (own) return { picture: seen(document.querySelector("main > .stage canvas")), name: words(own.querySelector("header h2")) };
  const link = [...document.querySelectorAll<HTMLElement>(`main a[href="${slug}"]`)].find((el) => el.checkVisibility({ visibilityProperty: true }));
  return { picture: seen(link?.querySelector("canvas")), name: words(link?.querySelector("b") ?? link) };
};

/** On a computer, a page turns into the next one dot by dot (lib/morph.ts). Phones slide pages in, the way their apps do. */
export default function Morph() {
  useEffect(() => {
    const desk = matchMedia("(min-width: 720px) and (not (pointer: coarse))");
    const root = document.documentElement;
    const off = new AbortController();
    const opts = { signal: off.signal };
    type Before = { shot: NonNullable<ReturnType<typeof capture>>; spots: Map<string, ReturnType<typeof spot>>; at: { x: number; y: number }; when: number };
    let before: Before | null = null;

    const look = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
      before = null;
      if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || !desk.matches || root.dataset.intro || !ready()) return;
      settle();
      const shot = capture(body());
      if (!shot) return;
      const box = link.getBoundingClientRect();
      const spots = new Map([link.getAttribute("href") ?? "", location.hash].filter((slug) => named(slug)).map((slug) => [slug, spot(slug)]));
      root.dataset.dots = ""; // no other entrance, and the big picture takes its size at once
      before = { shot, spots, at: { x: box.left + box.width / 2, y: box.top + box.height / 2 }, when: performance.now() };
    };
    const go = () => {
      const from = before;
      before = null;
      // the browser's own back button gives no warning, so there the page simply prints in
      if (!from || performance.now() - from.when > 600) return void delete root.dataset.dots;
      root.dataset.morph = "";
      hold(from.shot);
      let wait = 5; // the big picture needs a moment to draw itself
      const next = () => {
        if (--wait) return requestAnimationFrame(next);
        const shot = capture(body());
        const show = () => delete root.dataset.morph;
        if (!shot) {
          release();
          return show();
        }
        const pairs: Pair[] = [];
        for (const [slug, was] of from.spots) {
          const is = spot(slug);
          for (const part of ["name", "picture"] as const) {
            const [a, b] = [was[part], is[part]];
            if (a && b && a.width && b.width) pairs.push([a, b]);
          }
        }
        morph(from.shot, shot, from.at, pairs, show, document.querySelector(".top")?.getBoundingClientRect().bottom);
      };
      requestAnimationFrame(next);
    };
    let idle = 0;
    const wake = () => {
      if (root.dataset.intro) idle = window.setTimeout(wake, 500);
      else {
        warm();
        if (desk.matches) capture(body());
      }
    };
    idle = window.setTimeout(wake, 900);
    document.addEventListener("click", look, { ...opts, capture: true });
    addEventListener("hashchange", go, opts);
    addEventListener("resize", settle, opts);
    return () => {
      off.abort();
      clearTimeout(idle);
      settle();
    };
  }, []);
  return null;
}
