"use client";

import { useEffect, type MouseEvent } from "react";
import Icon from "./Icon";

/** The browser's own bar takes the page colour. */
const tint = () => {
  const color = getComputedStyle(document.body).backgroundColor;
  for (const meta of document.querySelectorAll('meta[name="theme-color"]')) meta.setAttribute("content", color);
};

export default function ThemeToggle() {
  useEffect(tint, []);
  const flip = (e: MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const root = document.documentElement;
    const next = root.dataset.theme === "home" ? "away" : "home";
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
    document
      .startViewTransition(swap)
      .ready.then(() =>
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
        ),
      )
      .catch(() => {}); // a second click skips the first one
  };
  return (
    <button type="button" className="theme" onClick={flip} aria-label="Switch between light and dark" title="light / dark">
      <span className="home">
        <Icon name="sun" />
      </span>
      <span className="away">
        <Icon name="moon" />
      </span>
    </button>
  );
}
