"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { StationId } from "../lib/content";

export type Mood = "idle" | "cheer" | "wave" | "think";

/*
 * The giant is a doodle cartoon of Jeffrey made of separate depth layers
 * (hair-back, body, face, eyes, mouth, nose, fringe, accessories). The layers sit at
 * different translateZ values inside a CSS-3D rig, so when it rotates towards the
 * cursor the head genuinely turns in perspective.
 */

const OUT = "#1d1530"; // outline: near-black plum
const SKIN = "#e4aa87";
const SKIN_SH = "#cd9175";
const SKIN_EDGE = "#b9805f";
const WHITE = "#ffffff";
const GOLD = "#ffc72c";
/* head art is drawn in reference-image coordinates, then fitted to the rig */
const HEAD = "translate(-40.4 -139) scale(0.92)";
const EYE_L = "M 241 398 C 252 383 272 377 292 379 C 312 381 326 393 327 410 C 326 430 308 443 288 443 C 262 443 244 428 241 398 Z";
const EYE_R = "M 411 408 C 413 392 428 380 452 380 C 474 380 492 390 497 405 C 498 428 480 444 458 444 C 430 442 412 430 411 408 Z";
const VB = "0 -60 600 760";

/* shirt colour per station: drawn as the body, details go on top */
const SHIRT: Record<StationId, string> = {
  home: "#1d5fd0", // Warriors blue
  about: "#ffffff", // white polo
  food: "#ffffff", // chef coat
  projects: "#2a2a33", // black tee
  experience: "#26264f", // gown
  contact: "#394461", // suit
};

/* ───────────── outfits (chest, drawn clipped to the body) ───────────── */

function Outfit({ id }: { id: StationId }) {
  switch (id) {
    case "home": // Steph-Curry-style jersey
      return (
        <g>
          <path d="M 190 446 Q 300 560 410 446" fill={SKIN} stroke={GOLD} strokeWidth="16" />
          <path d="M 120 470 Q 130 600 110 780 M 480 470 Q 470 600 490 780" fill="none" stroke={GOLD} strokeWidth="14" />
          <text x="300" y="540" textAnchor="middle" fontSize="28" fill={GOLD} stroke={OUT} strokeWidth="1.5" style={{ fontFamily: "var(--font-display)" }}>
            WARRIORS
          </text>
          <text x="300" y="636" textAnchor="middle" fontSize="104" fill={GOLD} stroke={OUT} strokeWidth="3.5" style={{ fontFamily: "var(--font-display)" }}>
            30
          </text>
        </g>
      );
    case "about": // white polo
      return (
        <g>
          <path d="M 205 446 L 256 514 L 300 492 L 344 514 L 395 446 L 346 440 L 300 486 L 254 440 Z" fill="#e9eef8" />
          <path d="M 300 492 L 300 650" fill="none" strokeWidth="4" />
          {[532, 572, 612].map((y) => (
            <circle key={y} cx="300" cy={y} r="6" fill="#4a6cf7" />
          ))}
        </g>
      );
    case "food": // chef coat + neckerchief
      return (
        <g>
          <path d="M 300 490 L 300 760" fill="none" strokeWidth="4" />
          {[540, 592, 644].map((y) => (
            <g key={y}>
              <circle cx="266" cy={y} r="9" fill="#ff5a4d" />
              <circle cx="334" cy={y} r="9" fill="#ff5a4d" />
            </g>
          ))}
          <path d="M 214 446 L 386 446 L 300 548 Z" fill="#ef3b4a" />
          <path d="M 250 462 l 8 -8 M 282 482 l 8 -8 M 312 482 l 8 -8" stroke={WHITE} strokeWidth="4" />
        </g>
      );
    case "projects": // black tee + arc reactor
      return (
        <g>
          <path d="M 226 446 Q 300 520 374 446" fill={SKIN} />
          <circle cx="300" cy="590" r="40" fill="#bff6ff" stroke="#35d6f5" strokeWidth="9" />
          <polygon points="300,564 324,606 276,606" fill="#35d6f5" stroke="none" />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <line key={i} x1={300 + Math.cos(a) * 52} y1={590 + Math.sin(a) * 52} x2={300 + Math.cos(a) * 66} y2={590 + Math.sin(a) * 66} stroke="#35d6f5" strokeWidth="5" />;
          })}
        </g>
      );
    case "experience": // gown + stole
      return (
        <g>
          <path d="M 236 446 L 300 520 L 364 446 L 340 438 L 300 484 L 260 438 Z" fill={WHITE} />
          <path d="M 218 444 L 268 470 L 250 760 L 190 760 Z M 382 444 L 332 470 L 350 760 L 410 760 Z" fill={GOLD} />
          <path d="M 226 560 l 34 6 M 222 620 l 32 6 M 374 560 l -34 6 M 378 620 l -32 6" stroke={OUT} strokeWidth="4" />
        </g>
      );
    case "contact": // suit + paisley tie
      return (
        <g>
          <path d="M 60 440 L 60 780 L 258 780 L 280 530 L 218 444 Z M 540 440 L 540 780 L 342 780 L 320 530 L 382 444 Z" fill="#2c3550" />
          <path d="M 222 444 L 300 550 L 378 444 L 340 440 L 300 480 L 260 440 Z" fill={WHITE} />
          <polygon points="284,486 316,486 310,514 290,514" fill="#c42b46" />
          <path d="M 290 514 L 276 632 L 300 676 L 324 632 L 310 514 Z" fill="#c42b46" />
          {[[292, 550], [308, 576], [294, 606]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx="5" ry="8" fill="#ffd1d8" stroke="none" transform={`rotate(${i % 2 ? 25 : -25} ${x} ${y})`} />
          ))}
          <polygon points="352,548 386,542 384,566 352,570" fill={GOLD} strokeWidth="3" />
        </g>
      );
  }
}

/* ───────────── accessories (in front of everything) ───────────── */

function Accessory({ id }: { id: StationId }) {
  switch (id) {
    case "home": // sweatband
      return <path d="M 140 120 Q 300 78 460 120" fill="none" stroke={GOLD} strokeWidth="24" />;
    case "food": // chef toque
      return (
        <g fill={WHITE} transform="translate(0 -22)">
          <path d="M 196 112 L 200 80 Q 140 70 160 26 Q 178 -20 236 -2 Q 276 -48 336 -6 Q 404 -22 428 26 Q 462 68 402 80 L 406 112 Z" />
          <path d="M 200 94 L 402 94" fill="none" strokeWidth="3" />
        </g>
      );
    case "projects": // big round tinted glasses
      return (
        <g strokeWidth="7">
          <rect x="160" y="200" width="118" height="80" rx="32" fill="#35d6f5" fillOpacity="0.22" />
          <rect x="316" y="200" width="118" height="80" rx="32" fill="#35d6f5" fillOpacity="0.22" />
          <path d="M 278 232 Q 297 222 316 232 M 160 226 L 120 214 M 434 226 L 474 214" fill="none" />
          <path d="M 180 212 Q 200 204 224 208 M 336 212 Q 356 204 380 208" fill="none" stroke={WHITE} strokeWidth="5" />
        </g>
      );
    case "experience": // mortarboard
      return (
        <g transform="translate(0 -26)">
          <path d="M 205 72 L 205 114 Q 300 144 395 114 L 395 72 Z" fill="#1d1d2e" />
          <polygon points="120,60 300,4 480,60 300,110" fill="#1d1d2e" />
          <path d="M 300 58 L 456 68 L 460 138" fill="none" stroke={GOLD} strokeWidth="6" />
          <path d="M 452 138 L 450 170 M 460 138 L 460 172 M 468 138 L 472 170" stroke={GOLD} strokeWidth="5" />
        </g>
      );
    default:
      return null;
  }
}

/* ───────────── mouth: a small friendly smile that opens when he talks ───────────── */

/* ───────────── layers ───────────── */

type LayerProps = { z: number; children: ReactNode; filter?: boolean; className?: string };

function Layer({ z, children, filter, className }: LayerProps) {
  const style: CSSProperties = { transform: `translateZ(${z}px)` };
  return (
    <svg className={`layer ${className ?? ""}`} viewBox={VB} style={style} preserveAspectRatio="xMidYMin meet">
      <g
        stroke={OUT}
        strokeWidth="5"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill={SKIN}
        filter={filter && false ? "url(#boil)" : undefined}
      >
        {children}
      </g>
    </svg>
  );
}


export default function Giant({
  outfit,
  talking,
  visible,
  mood,
}: {
  outfit: StationId;
  talking: boolean;
  visible: boolean;
  mood: Mood;
}) {
  const rig = useRef<HTMLDivElement>(null);
  const eyeL = useRef<SVGGElement>(null);
  const eyeR = useRef<SVGGElement>(null);
  const lidL = useRef<SVGGElement>(null);
  const lidR = useRef<SVGGElement>(null);
  const happy = useRef<SVGGElement>(null);
  const mouth1 = useRef<SVGImageElement>(null);
  const mouth15 = useRef<SVGImageElement>(null);
  const mouth2 = useRef<SVGImageElement>(null);
  const sparks = useRef<HTMLDivElement>(null);
  const talkRef = useRef(false);
  const moodRef = useRef<Mood>("idle");

  useEffect(() => {
    talkRef.current = talking;
  }, [talking]);
  useEffect(() => {
    moodRef.current = mood;
  }, [mood]);

  useEffect(() => {
    const m = { x: 0, y: -0.15, sx: 0, sy: -0.15 };
    let raf = 0;
    let nextBlink = 2;
    let blinkT = -1;
    let open = 0;
    let lidB = 1;
    let hop = 0;

    const onMove = (e: MouseEvent) => {
      m.x = (e.clientX / window.innerWidth) * 2 - 1;
      m.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("mousemove", onMove);

    const loop = (now: number) => {
      const t = now / 1000;
      const md = moodRef.current;
      const cheer = md === "cheer";
      const think = md === "think";
      const nod = md === "wave";
      m.sx += ((think ? 0.6 : m.x) - m.sx) * 0.1;
      m.sy += ((think ? -0.9 : m.y) - m.sy) * 0.1;

      // the whole rig turns in 3D towards the cursor
      hop += ((cheer ? -Math.abs(Math.sin(t * 9)) * 36 : 0) - hop) * 0.4;
      const bob = Math.sin(t * 1.7) * 4 + hop;
      const nodAngle = nod ? Math.sin(t * 9) * 5 : 0;
      if (rig.current)
        rig.current.style.transform = `translateY(${bob}px) rotateY(${m.sx * 22}deg) rotateX(${-m.sy * 12 + nodAngle}deg) rotateZ(${m.sx * 2}deg)`;

      // eyes slide a little extra, so they lead the head
      const ex = think ? 8 : m.sx * 9;
      const ey = think ? -7 : m.sy * 6;
      eyeL.current?.setAttribute("transform", `translate(${ex} ${ey})`);
      eyeR.current?.setAttribute("transform", `translate(${ex} ${ey})`);

      if (blinkT < 0 && t > nextBlink) blinkT = t;
      let b = 1;
      if (blinkT >= 0) {
        const k = (t - blinkT) / 0.15;
        b = k >= 1 ? 1 : Math.max(0.08, Math.abs(1 - 2 * k));
        if (k >= 1) {
          blinkT = -1;
          nextBlink = t + 2 + Math.random() * 3;
        }
      }
      // lids: blink, or squeezed shut when he cheers
      lidB += ((cheer ? 0 : b) - lidB) * 0.5;
      const lidShift = (1 - lidB) * 86.0;
      lidL.current?.setAttribute("transform", `translate(0 ${lidShift})`);
      lidR.current?.setAttribute("transform", `translate(0 ${lidShift})`);
      happy.current?.setAttribute("opacity", String(Math.max(0, 1 - lidB * 3)));

      const target = cheer
        ? 0.95
        : talkRef.current
          ? 0.25 + 0.7 * Math.abs(Math.sin(t * 12)) * (0.6 + 0.4 * Math.sin(t * 4.3))
          : think
            ? 0.3
            : 0;
      open += (target - open) * 0.35;
      const ss = (a: number, b: number, v: number) => {
        const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
        return k * k * (3 - 2 * k);
      };
      mouth1.current?.setAttribute("opacity", String(1 - ss(0.03, 0.18, open)));
      mouth15.current?.setAttribute("opacity", String(ss(0.05, 0.25, open) * (1 - ss(0.5, 0.8, open))));
      mouth2.current?.setAttribute("opacity", String(ss(0.45, 0.85, open)));

      if (sparks.current) sparks.current.dataset.on = cheer ? "1" : "0";
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <div className="giant" data-visible={visible} aria-hidden>
      {/* shared paint: shading hatch, wobble filter, clips */}
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="boil" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="1" result="n">
              <animate attributeName="seed" values="1;4;2;7;3;5" dur="0.9s" calcMode="discrete" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="n" scale="3" />
          </filter>
          <clipPath id="bodyClip">
            <path d="M 80 780 C 80 560 150 450 300 450 C 450 450 520 560 520 780 Z" />
          </clipPath>
          <clipPath id="eyeL">
            <path d={EYE_L} />
          </clipPath>
          <clipPath id="eyeR">
            <path d={EYE_R} />
          </clipPath>
        </defs>
      </svg>

      <div className="rig" ref={rig}>
        {/* shoulders + outfit */}
        <Layer z={-18}>
          <path d="M 80 780 C 80 560 150 450 300 450 C 450 450 520 560 520 780 Z" fill={SHIRT[outfit]} />
          <g clipPath="url(#bodyClip)">
            <g key={outfit} className="outfit-pop">
              <Outfit id={outfit} />
            </g>
          </g>
        </Layer>

        {/* neck */}
        <Layer z={-8}>
          <path d="M 256 380 L 250 472 Q 300 500 350 472 L 344 380 Z" stroke={SKIN_EDGE} strokeWidth="3" />
          <path d="M 254 380 L 252 430 Q 300 458 348 430 L 346 380 Z" fill={SKIN_SH} stroke="none" />
        </Layer>

        {/* head: cut straight out of the reference art */}
        <Layer z={0}>
          <g transform={HEAD}>
            <image href="/face/head.png" x="0" y="0" width="720" height="800" />
          </g>
        </Layer>

        {/* eyes: irises slide inside the eye openings, skin lids do the blink */}
        <Layer z={10}>
          <g transform={HEAD}>
            <g clipPath="url(#eyeL)">
              <g ref={eyeL}>
                <image href="/face/iris-1.png" x="264.0" y="379.3" width="54.7" height="64.0" />
              </g>
              <g ref={lidL}>
                <image href="/face/lid-1.png" x="229.3" y="282.0" width="109.3" height="86.0" />
              </g>
            </g>
            <g clipPath="url(#eyeR)">
              <g ref={eyeR}>
                <image href="/face/iris-2.png" x="424.7" y="380.0" width="55.3" height="64.7" />
              </g>
              <g ref={lidR}>
                <image href="/face/lid-2.png" x="399.3" y="282.0" width="109.3" height="86.7" />
              </g>
            </g>
            <g ref={happy} opacity="0" fill="none" stroke="#1d1112" strokeWidth="9" strokeLinecap="round">
              <path d="M 242 418 Q 285 370 330 418" />
              <path d="M 410 420 Q 455 372 500 420" />
            </g>
          </g>
        </Layer>

        {/* mouth: smile and the two speaking mouths from the reference, crossfaded */}
        <Layer z={12}>
          <g transform={HEAD}>
            <image ref={mouth1} href="/face/mouth-1.png" x="280.7" y="490.7" width="190.0" height="94.0" />
            <image ref={mouth15} href="/face/mouth-15.png" x="310.7" y="494.7" width="130.0" height="110.0" opacity="0" />
            <image ref={mouth2} href="/face/mouth-2.png" x="306.7" y="492.7" width="138.0" height="118.0" opacity="0" />
          </g>
        </Layer>

        {/* hats, glasses, headbands */}
        <Layer z={40}>
          <Accessory id={outfit} />
        </Layer>
      </div>

      {/* confetti when he's happy */}
      <div className="sparks" ref={sparks} data-on="0">
        {Array.from({ length: 10 }).map((_, i) => (
          <i key={i} style={{ ["--i" as string]: i }}>
            {i % 2 ? "✦" : "+"}
          </i>
        ))}
      </div>
    </div>
  );
}
