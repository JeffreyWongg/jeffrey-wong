"use client";

import { useEffect } from "react";

/** Panels open with plain #links. This adds Esc and click-again to close, and moves keyboard focus in and back out. */
export default function PanelKeys() {
  useEffect(() => {
    let opener: Element | null = null;
    const off = new AbortController();
    const opts = { signal: off.signal };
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
