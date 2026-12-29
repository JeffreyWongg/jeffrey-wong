"use client";

import { useEffect, useState } from "react";
import { site } from "../lib/content";
import Icon from "./Icon";

/** Plays the stadium fly-in. Hidden under Reduce motion. */
export default function Replay() {
  const [cant, setCant] = useState(false);
  useEffect(() => {
    let timer = 0;
    const sorry = () => {
      setCant(true);
      clearTimeout(timer);
      timer = window.setTimeout(() => setCant(false), 6000);
    };
    addEventListener("nointro", sorry);
    return () => {
      clearTimeout(timer);
      removeEventListener("nointro", sorry);
    };
  }, []);
  return (
    <button type="button" className="music replay" aria-live="polite" onClick={() => dispatchEvent(new Event("replay"))}>
      <Icon name="replay" size={13} />
      {cant ? site.noReplay : site.replay}
    </button>
  );
}
