"use client";

import { useEffect, useRef } from "react";
import { nav } from "../lib/content";
import Icon from "./Icon";

/** The tab bar on phones. It steps aside while someone scrolls down to read, and comes back when they scroll up
 * or reach the end, so it never sits on the words. */
export default function Tabs({ away }: { away?: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let last = scrollY;
    const tuck = (yes: boolean) => ref.current?.classList.toggle("tucked", yes);
    const onScroll = () => {
      const y = scrollY;
      const end = y + innerHeight >= document.documentElement.scrollHeight - 120;
      if (!end && Math.abs(y - last) < 6) return; // a resting finger isn't scrolling
      tuck(y > last && y > 40 && !end);
      last = y;
    };
    const back = () => tuck(false);
    // the browser's own bars coming back means someone wants to go somewhere
    let tall = innerHeight;
    const onResize = () => {
      if (innerHeight < tall) back();
      tall = innerHeight;
    };
    addEventListener("resize", onResize);
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("hashchange", back);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("hashchange", back);
      removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <nav ref={ref} className="tabs" aria-label="Tabs">
      <a href={away ? "/" : "#"} data-tab="home">
        <Icon name="home" size={22} />
        home
      </a>
      {nav.map((item) => (
        <a key={item.label} href={away && item.href.startsWith("#") ? `/${item.href.slice(1)}` : item.href} data-tab={item.label}>
          <Icon name={item.icon ?? "folder"} size={22} />
          {item.label}
        </a>
      ))}
    </nav>
  );
}
