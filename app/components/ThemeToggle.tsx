"use client";

import { useEffect, useRef } from "react";
import Icon from "./Icon";

/** The browser's own bar takes the page colour. */
const tint = () => {
  const color = getComputedStyle(document.body).backgroundColor;
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.setAttribute("content", color);
};

export default function ThemeToggle() {
  useEffect(tint, []);
  const wanted = useRef<string | null>(null); // a second press can come before the first has changed the page
  const flip = (button: HTMLElement) => {
    const box = button.getBoundingClientRect();
    const root = document.documentElement;
    const next = (wanted.current ?? root.dataset.theme) === "home" ? "away" : "home";
    wanted.current = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    const swap = () => {
      root.dataset.theme = next;
      tint();
    };
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
    // the new colours open up in a circle from the button
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const change = document.startViewTransition(swap);
    // while the circle opens, the browser sends every press to the page and none to its buttons, so this listens for it
    const again = (e: MouseEvent) => {
      if (button.contains(e.target as Node) || e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) return;
      change.skipTransition();
      flip(button);
    };
    document.addEventListener("click", again);
    change.finished.finally(() => document.removeEventListener("click", again));
    change.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {}); // a second press cuts the first one short
  };
  return (
    <button type="button" className="theme" onClick={(e) => flip(e.currentTarget)} aria-label="Switch between light and dark" title="light / dark">
      <span className="home">
        <Icon name="sun" />
      </span>
      <span className="away">
        <Icon name="moon" />
      </span>
    </button>
  );
}
