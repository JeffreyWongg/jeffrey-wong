"use client";

import { useEffect } from "react";
import { site } from "../lib/content";

/**
 * Panels open with plain #links. This adds Esc and click-again to close, moves keyboard focus in and back out,
 * and lets phones hand links to their apps. */
export default function PanelKeys() {
  useEffect(() => {
    let opener: Element | null = null;
    let place = 0; // where the page was before a panel opened, so phones can return to it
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
    // each page gets its own name in the tab and in the browser's history
    const entitle = (open: Element | null) => {
      const name = open?.querySelector("h2")?.textContent;
      document.title = name ? `${name}, ${site.name}` : site.title;
    };
    const panel = () => {
      const el = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
      return el?.classList.contains("panel") ? el : null;
    };
    document.addEventListener(
      "click",
      (e) => {
        const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
        if (!link) return;
        if (link.closest("nav") && panel() && link.getAttribute("href") === location.hash) {
          e.preventDefault();
          location.hash = "";
        } else if (!link.closest(".panel, h1")) {
          opener = link;
          if (!panel()) place = scrollY;
        }
      },
      opts,
    );
    // the hackathon tags open the list itself, right where it is
    document.addEventListener(
      "click",
      (e) => {
        const link = e.target instanceof Element ? e.target.closest('a[href="#hackathons"]') : null;
        const row = document.getElementById("hackathons");
        const list = row?.querySelector("details");
        if (!link || !row || !list) return;
        e.preventDefault();
        list.open = true;
        const box = row.getBoundingClientRect();
        if (box.top < 0 || box.bottom > innerHeight * 0.85) row.scrollIntoView({ block: "center" });
      },
      opts,
    );
    // the "more" cards float over the page on desktop, so a click elsewhere or Esc puts them away
    const card = () => (matchMedia("(min-width: 720px) and (not (pointer: coarse))").matches ? document.querySelector<HTMLDetailsElement>(".drop[open]") : null);
    for (const type of ["pointerdown", "focusin"] as const) {
      document.addEventListener(
        type,
        (e) => {
          const open = card();
          // mini Jeffrey can open a card himself, and typing to him shouldn't close it
          if (open && e.target instanceof Element && !open.contains(e.target) && !(type === "focusin" && e.target.closest(".chat"))) open.open = false;
        },
        opts,
      );
    }
    document.addEventListener(
      "keydown",
      (e) => {
        const drop = card();
        if (e.key === "Escape" && drop && !document.querySelector("dialog[open]")) {
          drop.open = false;
          drop.querySelector("summary")?.focus({ preventScroll: true });
          return;
        }
        if (e.key === "Escape" && panel() && !document.querySelector("dialog[open]")) location.hash = "";
      },
      opts,
    );
    addEventListener(
      "hashchange",
      () => {
        if (location.hash === "#main") return; // the skip link: the browser moves focus by itself
        const open = panel();
        entitle(open);
        if (open) {
          const drop = card();
          if (drop) drop.open = false;
          // keep typing if Jeffrey opened this from the chat
          if (!document.activeElement?.closest(".chat")) open.focus({ preventScroll: true });
          scrollTo(0, 0);
          return;
        }
        if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
        if (!opener?.closest(".tabs")) scrollTo(0, place);
      },
      opts,
    );
    if (panel()) entitle(panel());
    return () => off.abort();
  }, []);
  return null;
}
