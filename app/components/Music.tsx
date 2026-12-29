"use client";

import { useEffect, useRef, useState } from "react";
import type { Lofi } from "../lib/lofi";

/** Off until someone presses it. The beat only loads then. */
export default function Music() {
  const [on, setOn] = useState(false);
  const player = useRef<{ ctx: AudioContext; beat: Lofi } | null>(null);
  const rest = useRef(0);
  const wanted = useRef(false); // someone can press pause while the beat is still loading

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

  // lil jeff can turn it off when someone asks him to
  useEffect(() => {
    const hush = () => {
      if (!wanted.current) return;
      wanted.current = false;
      setOn(false);
      player.current?.beat.stop();
      rest.current = window.setTimeout(() => void player.current?.ctx.suspend(), 600);
    };
    addEventListener("hush", hush);
    return () => removeEventListener("hush", hush);
  }, []);

  const toggle = async () => {
    wanted.current = !on;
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
      try {
        const { Lofi } = await import("../lib/lofi");
        player.current ??= { ctx, beat: new Lofi(ctx) };
      } catch {
        void ctx.close();
        setOn(false); // offline, most likely
        return;
      }
      if (player.current.ctx !== ctx) void ctx.close();
    }
    if (!wanted.current) return;
    await player.current.ctx.resume();
    if (wanted.current) player.current.beat.start();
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
