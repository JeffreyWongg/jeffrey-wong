"use client";

import { useEffect } from "react";

/**
 * Panels open with plain #links. This adds Esc and click-again to close, moves keyboard focus in and back out,
 * and lets phones hand links to their apps. */
export default function PanelKeys() {
  useEffect(() => {
    let opener: Element | null = null;
    const off = new AbortController();
    const opts = { signal: off.signal };
    // Phones open the Instagram, LinkedIn or YouTube app from an ordinary link, but a new-tab link can get
    // stuck in the browser. Without the app, it opens here and the back button returns.
    const touch = matchMedia("(pointer: coarse)");
    document.addEventListener(
      "click",
      (e) => {
        const link = e.target instanceof Element ? e.target.closest('a[target="_blank"]') : null;
        if (link && touch.matches) link.removeAttribute("target");
      },
      { signal: off.signal, capture: true },
    );
    const panel = () => (location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null);
    document.addEventListener(
      "click",
      (e) => {
        const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
        if (!link) return;
        if (link.closest("nav") && panel() && link.getAttribute("href") === location.hash) {
          e.preventDefault();
          location.hash = "";
        } else if (!link.closest(".panel, h1")) opener = link;
      },
      opts,
    );
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape" && panel()) location.hash = "";
      },
      opts,
    );
    addEventListener(
      "hashchange",
      () => {
        const open = panel();
        if (open) open.focus({ preventScroll: true });
        else if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
      },
      opts,
    );
    return () => off.abort();
  }, []);
  return null;
}
