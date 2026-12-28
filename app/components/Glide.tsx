"use client";

import { useEffect } from "react";

const EASE = 95; // ms: how long the page takes to cover most of what's left

/** Smooth scrolling for a mouse wheel or trackpad: the page glides to where the wheel sent it. Touch screens already do
 * this, and with Reduce motion the page scrolls the ordinary way. Keys, links and the scroll bar are left alone. */
export default function Glide() {
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let goal = 0;
    let at = 0;
    let last = 0;
    let frame = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const step = (now: number) => {
      if (Math.abs(scrollY - at) > 2) return stop(); // something else moved the page, so it wins
      at += (goal - at) * (1 - Math.exp(-Math.min(Math.max(now - last, 0), 50) / EASE));
      last = now; // the first frame can carry a time from just before the wheel moved
      if (Math.abs(goal - at) < 0.5) at = goal;
      scrollTo({ top: at, behavior: "instant" });
      if (at === goal) return stop();
      frame = requestAnimationFrame(step);
    };
    /** A box that scrolls by itself, like the resume or a long answer, keeps its own wheel. */
    const own = (el: Element | null) => {
      for (; el && el !== document.body && el !== root; el = el.parentElement) {
        if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
      }
      return false;
    };
    const wheel = (e: WheelEvent) => {
      if (calm.matches || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.querySelector("dialog[open]") || root.dataset.intro || own(e.target instanceof Element ? e.target : null)) return;
      e.preventDefault();
      if (!frame) goal = at = scrollY;
      const unit = e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? innerHeight : 1;
      goal = Math.max(0, Math.min(goal + e.deltaY * unit, root.scrollHeight - innerHeight));
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    addEventListener("wheel", wheel, { passive: false });
    return () => {
      stop();
      removeEventListener("wheel", wheel);
    };
  }, []);
  return null;
}
