"use client";

import { useEffect } from "react";
import { site } from "../lib/content";
import { titled } from "../lib/meta";

/**
 * Panels open with plain #links. This adds Esc and click-again to close, moves keyboard focus in and back out,
 * takes "back" to the previous screen, and lets phones hand links to their apps. */
export default function PanelKeys() {
  useEffect(() => {
    let opener: Element | null = null;
    let top = false; // the name and the home tab start the page again, unlike "back"
    let place = 0; // where the page was before a panel opened, so phones can return to it
    // How many panels deep we are, kept with each entry in the browser's history. Closing goes back that far, so the
    // browser's own back button then leaves the site instead of opening the panel again.
    const depth = () => Number(history.state?.depth ?? 0);
    // Next.js reloads the page on "back" when an entry isn't marked as its own, so ours carry its mark along.
    let mark: object = {};
    const learn = () => {
      if (history.state?.__NA) mark = history.state;
    };
    learn();
    let deep = depth();
    const panel = () => {
      const el = location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null;
      return el?.classList.contains("panel") ? el : null;
    };
    // Someone who followed a link straight to a panel has no front page behind them to go back to.
    let landed: boolean = history.state?.landed ?? Boolean(panel());
    const keep = (value: number) => history.replaceState({ ...mark, ...history.state, depth: value, landed }, "");
    let next: string | null | undefined; // while a panel closes: what was clicked in the meantime
    const close = () => {
      if (landed || deep <= 0) return location.replace("#");
      next = null;
      history.go(-deep);
    };
    // "back" and Esc go to the screen before this one. Someone who came straight here has none, so they go up a level.
    const spots = new Map<string, number>(); // how far down each panel was when it was left
    let swapped = false;
    const back = () => {
      if (deep > 0) return history.back();
      swapped = true;
      location.replace(panel()?.querySelector(".back")?.getAttribute("href") ?? "#");
    };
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
      document.title = name ? titled(name) : site.title;
    };
    document.addEventListener(
      "click",
      (e) => {
        const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
        if (!link) return;
        // going back takes the browser a moment, so a click before it's done waits its turn
        if (next !== undefined) {
          e.preventDefault();
          next = link.getAttribute("href");
          return;
        }
        learn();
        if (panel()) spots.set(location.hash, scrollY);
        if (link.matches(".back")) {
          e.preventDefault();
          back();
        } else if (link.closest("nav") && panel() && link.getAttribute("href") === location.hash) {
          e.preventDefault();
          close();
        } else if (panel() && link.getAttribute("href") === "#") {
          e.preventDefault();
          top = true;
          close();
        } else if (!link.closest(".panel, h1")) {
          opener = link;
          if (!panel()) place = scrollY;
        }
      },
      opts,
    );
    // the "more" cards float over the page on desktop, so a click elsewhere or Esc puts them away
    const card = () => (matchMedia("(min-width: 720px) and (not (pointer: coarse))").matches ? document.querySelector<HTMLDetailsElement>(".drop[open]") : null);
    // it opens downwards, so on a short window the end of it can be below the screen
    document.addEventListener(
      "toggle",
      (e) => {
        const open = card();
        if (open && e.target === open) open.querySelector(".told")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      },
      { ...opts, capture: true },
    );
    for (const type of ["pointerdown", "focusin"] as const) {
      document.addEventListener(
        type,
        (e) => {
          const open = card();
          // lil jeff can open a card himself, and typing to him shouldn't close it
          if (open && e.target instanceof Element && !open.contains(e.target) && !(type === "focusin" && e.target.closest(".chat"))) open.open = false;
        },
        opts,
      );
    }
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.defaultPrevented) return; // the chat used it
        const drop = card();
        if (e.key === "Escape" && drop && !document.querySelector("dialog[open]")) {
          drop.open = false;
          drop.querySelector("summary")?.focus({ preventScroll: true });
          return;
        }
        if (e.key === "Escape" && panel() && !document.querySelector("dialog[open]")) back();
      },
      opts,
    );
    addEventListener(
      "hashchange",
      (e) => {
        document.documentElement.dataset.arrived = ""; // the front page makes its entrance once
        if (location.hash === "#main") return; // the skip link: the browser moves focus by itself
        const open = panel();
        const before = deep;
        if (!open) {
          deep = 0;
          landed = false;
        }
        else if (swapped) keep((deep = 0));
        else if (history.state?.depth === undefined) keep(++deep);
        else deep = depth();
        swapped = false;
        const waiting = next;
        next = undefined;
        if (!open && waiting && waiting !== "#") {
          location.hash = waiting;
          return;
        }
        entitle(open);
        // a name that leads to one line of a longer page points that line out
        document.querySelector("#about .lit")?.classList.remove("lit");
        const find = open?.id === "about" && opener instanceof HTMLElement ? opener.textContent?.trim() : null;
        if (find) [...document.querySelectorAll("#about dd b")].find((b) => b.textContent === find)?.parentElement?.classList.add("lit");
        if (open) {
          const drop = card();
          if (drop) drop.open = false;
          // keep typing if Jeffrey opened this from the chat
          // going back lands on the link that was followed, where it was
          const returned = deep < before;
          const from = returned ? open.querySelector<HTMLElement>(`a[href="${new URL(e.oldURL).hash}"]:not(.back)`) : null;
          const typing = document.activeElement?.closest(".chat");
          if (!typing) open.focus({ preventScroll: true });
          // the browser moves focus itself on the way back, so this has to come after
          if (from && !typing) setTimeout(() => from.focus({ preventScroll: true }), 60);
          scrollTo(0, returned ? (spots.get(location.hash) ?? 0) : 0);
          // on a phone the line can be below the screen
          if (!returned) document.querySelector("#about:target .lit")?.scrollIntoView({ block: "center" });
          if (!returned && open.id === "work" && opener?.closest('[data-kind="jobs"]')) open.querySelector(".rows")?.scrollIntoView();
          return;
        }
        if (top) {
          top = false;
          place = 0;
          scrollTo(0, 0);
          // the browser puts the old place back a moment later, so once more after that
          requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, 0)));
          return;
        }
        if (opener instanceof HTMLElement && !document.activeElement?.closest(".chat")) opener.focus({ preventScroll: true });
        if (!opener?.closest(".tabs")) scrollTo(0, place);
      },
      opts,
    );
    if (panel()) entitle(panel());
    return () => off.abort();
  }, []);
  return null;
}
