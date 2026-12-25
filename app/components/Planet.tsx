"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { STATIONS, type StationId } from "../lib/content";
import { sfx } from "../lib/sfx";

/** Muse's drawing for each country, and what it says when you hover it. */
const ART: Record<StationId, { src: string; label: string }> = {
  home: { src: "/art/hoop.png", label: "click to shoot" },
  about: { src: "/art/house.png", label: "home sweet home" },
  food: { src: "/art/bowl.png", label: "ramen. always ramen." },
  projects: { src: "/art/desk.png", label: "where things get built" },
  experience: { src: "/art/scoreboard.png", label: "the season so far" },
  contact: { src: "/art/mailbox.png", label: "you've got mail?" },
};

const SLICE = 360 / STATIONS.length;

/**
 * The planet never moves: it only turns, like a wheel, to bring the next
 * country to the top. Everything standing on it rides along.
 */
export default function Planet({
  index,
  shootSignal,
  onShoot,
  onScore,
  onHint,
}: {
  index: number;
  shootSignal: number;
  onShoot: () => void;
  onScore: () => void;
  onHint: (text: string | null) => void;
}) {
  const ball = useRef<HTMLImageElement>(null);
  const scored = useRef(onScore);
  const flying = useRef(false);
  useEffect(() => {
    scored.current = onScore;
  }, [onScore]);

  useEffect(() => {
    const el = ball.current;
    if (!shootSignal || !el || flying.current) return;
    flying.current = true;
    sfx.release();
    // distances are fractions of the hoop drawing, so the arc fits any screen
    const size = el.parentElement!.offsetWidth;
    const at = (x: number, y: number, turn: number) => `translate(${x * size}px, ${y * size}px) rotate(${turn}deg)`;
    const shot = el.animate(
      [
        { transform: at(0, 0, 0), easing: "cubic-bezier(0.3, 0.6, 0.6, 1)" },
        { transform: at(-0.2, -1.0, -200), offset: 0.45, easing: "cubic-bezier(0.4, 0, 0.7, 0.4)" },
        { transform: at(-0.37, -0.5, -400), offset: 0.72 },
        { transform: at(-0.37, 0, -540), offset: 0.9 },
        { transform: at(0, 0, -720) },
      ],
      { duration: 1500 }
    );
    const net = setTimeout(() => {
      sfx.swish();
      sfx.cheer();
      scored.current();
    }, 1080);
    shot.onfinish = () => (flying.current = false);
    return () => {
      clearTimeout(net);
      shot.cancel();
      flying.current = false;
    };
  }, [shootSignal]);

  return (
    <div className="planet">
      <div className="wheel" style={{ transform: `rotate(${-index * SLICE}deg)` }}>
        <div className="globe" />
        {STATIONS.map((s, i) => (
          <div key={s.id} style={{ "--turn": `${i * SLICE}deg` } as CSSProperties}>
            {/* little pines between countries, so you can see it turning */}
            <svg className="on-rim pine" viewBox="0 0 60 80" aria-hidden>
              <path d="M30 6 L48 34 L39 33 L54 60 L6 60 L21 33 L12 34 Z M30 60 V78" />
            </svg>
            <div
              className="on-rim country"
              data-here={i === index}
              onPointerEnter={() => onHint(ART[s.id].label)}
              onPointerLeave={() => onHint(null)}
              onClick={s.id === "home" ? onShoot : () => sfx.pop()}
            >
              <img className="drawing" src={ART[s.id].src} alt="" draggable={false} />
              {s.id === "home" && <img ref={ball} className="shot-ball" src="/art/ball.png" alt="" draggable={false} />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
