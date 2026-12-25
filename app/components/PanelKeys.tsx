"use client";

import { useEffect } from "react";

/** Panels open with plain #links. This adds Esc to close, and moves keyboard focus in and back out. */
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
        if (link && !link.closest(".panel")) opener = link;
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
