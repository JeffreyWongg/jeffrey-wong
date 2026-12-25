"use client";

import { useEffect, useRef, useState } from "react";
import type { Lofi } from "../lib/lofi";

/** Off until someone presses it. The beat only loads then. */
export default function Music() {
  const [on, setOn] = useState(false);
  const player = useRef<{ ctx: AudioContext; beat: Lofi } | null>(null);
  const rest = useRef(0);

  useEffect(() => {
    if (!on) return;
    const swish = () => player.current?.beat.swish();
    addEventListener("swish", swish);
    return () => removeEventListener("swish", swish);
  }, [on]);

  useEffect(
    () => () => {
      clearTimeout(rest.current);
      player.current?.beat.stop();
      void player.current?.ctx.close();
      player.current = null;
    },
    [],
  );

  const toggle = async () => {
    if (on) {
      setOn(false);
      player.current?.beat.stop();
      rest.current = window.setTimeout(() => void player.current?.ctx.suspend(), 600);
      return;
    }
    clearTimeout(rest.current);
    setOn(true);
    if (!player.current) {
      const ctx = new AudioContext(); // made inside the click, as browsers require
      const { Lofi } = await import("../lib/lofi");
      player.current = { ctx, beat: new Lofi(ctx) };
    }
    await player.current.ctx.resume();
    player.current.beat.start();
  };

  return (
    <button type="button" className={on ? "music on" : "music"} aria-label={on ? "Pause music" : "Play music"} onClick={toggle}>
      <i aria-hidden="true">
        <b />
        <b />
        <b />
      </i>
      {on ? "pause" : "music"}
    </button>
  );
}
