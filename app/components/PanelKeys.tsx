"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Pages open with plain links. This adds Esc and click-again to close, moves keyboard focus in and back out,
 * and lets phones hand links to their apps.
 */
export default function PanelKeys() {
  const router = useRouter();
  const here = usePathname();
  const before = useRef(here);
  const opener = useRef<string | null>(null); // the link that opened a page, to return to
  const place = useRef(0); // where the front page was before that, so phones can return to it

  useEffect(() => {
    if (before.current === here) return;
    before.current = here;
    const panel = document.querySelector<HTMLElement>(".panel");
    if (panel) {
      // keep typing if Jeffrey opened this from the chat
      if (!document.activeElement?.closest(".chat")) panel.focus({ preventScroll: true });
      scrollTo(0, 0);
    } else if (opener.current) {
      document.querySelector<HTMLElement>(`.story a[href="${opener.current}"]`)?.focus({ preventScroll: true });
      scrollTo(0, place.current);
    }
    dispatchEvent(new Event("page"));
  }, [here]);

  useEffect(() => {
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
    // capture, so this runs before the link itself
    document.addEventListener(
      "click",
      (e) => {
        const link = e.target instanceof Element ? e.target.closest('a[href^="/"]') : null;
        if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return;
        const href = link.getAttribute("href");
        if (link.closest("nav") && href !== "/" && href === location.pathname) {
          e.preventDefault();
          router.push("/");
        } else if (!document.querySelector(".panel")) {
          opener.current = link.closest(".story") ? href : null;
          place.current = scrollY;
        }
      },
      { signal: off.signal, capture: true },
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
        if (e.key === "Escape" && document.querySelector(".panel") && !document.querySelector("dialog[open]")) router.push("/");
      },
      opts,
    );
    return () => off.abort();
  }, [router]);
  return null;
}
