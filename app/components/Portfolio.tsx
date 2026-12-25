"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ABOUT,
  CONTACT,
  EXPERIENCE,
  FOOD,
  HERO,
  PROJECTS,
  SKILLS,
  STATIONS,
  type StationId,
} from "../lib/content";
import { initAudio, isMuted, setMuted, sfx, subscribeMuted } from "../lib/sfx";
import AskBar, { Bubble } from "./AskBar";
import Giant, { type Mood } from "./Giant";
import Loader from "./Loader";
import Planet from "./Planet";

const Tags = ({ items }: { items: string[] }) => (
  <p className="tags">
    {items.map((t, i) => (
      <span key={i}>{t}</span>
    ))}
  </p>
);

/** Muse's station drawings, one per panel heading. */
const Art = ({ name }: { name: string }) => <img className="art" src={`/art/${name}.png`} alt="" />;

function Panel({
  id,
  project,
  onPick,
}: {
  id: StationId;
  project: number;
  onPick: (i: number) => void;
}) {
  if (id === "home") {
    return (
      <div className="note hero">
        <Art name="hoop" />
        <p className="kicker">hey, i&apos;m</p>
        <h1>{HERO.name}</h1>
        <p className="lede">{HERO.tagline}</p>
        <Tags items={HERO.interests} />
        <div className="box">
          {HERO.boxScore.map((s) => (
            <div key={s.label}>
              <b>{s.value}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
        <p className="status">
          <i /> {HERO.status}
        </p>
        <p className="cue">click the ball (or press space) · scroll or ← → to travel</p>
      </div>
    );
  }
  if (id === "about") {
    return (
      <div className="note">
        <Art name="house" />
        <h2>about me</h2>
        <div className="about-row">
          <div className="photo">
            {ABOUT.photo ? <img src={ABOUT.photo} alt="Jeffrey Wong" /> : <span>[your photo]</span>}
          </div>
          <p>{ABOUT.bio}</p>
        </div>
        <dl className="facts">
          {ABOUT.facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }
  if (id === "food") {
    return (
      <div className="note">
        <Art name="bowl" />
        <h2>food</h2>
        <p>{FOOD.intro}</p>
        <ol className="rank">
          {FOOD.favourites.map((f, i) => (
            <li key={i}>
              <span className="num">{i + 1}</span>
              <span>
                <b>{f.name}</b>
                <em>{f.note}</em>
              </span>
            </li>
          ))}
        </ol>
        <p className="craving">
          craving right now → <b>{FOOD.craving}</b>
        </p>
      </div>
    );
  }
  if (id === "projects") {
    const p = PROJECTS[project];
    return (
      <div className="note">
        <Art name="desk" />
        <h2>things i built</h2>
        <div className="tabs">
          {PROJECTS.map((x, i) => (
            <button key={x.slug} data-on={i === project} onClick={() => { sfx.click(); onPick(i); }}>
              {x.name}
            </button>
          ))}
        </div>
        <div className="shot">
          {p.image ? <img src={p.image} alt={`${p.name} screenshot`} /> : <span>[screenshot — 16:9]</span>}
        </div>
        <h3>
          {p.name} <small>{p.year}</small>
        </h3>
        <p>{p.tagline}</p>
        <p className="muted">{p.description}</p>
        <ul className="bul">
          {p.highlights.map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>
        <Tags items={p.stack} />
        <p className="links">
          {p.links.map((l) => (
            <a key={l.label} href={l.href} className="link">
              {l.label} →
            </a>
          ))}
        </p>
        <details className="skills">
          <summary>toolbox</summary>
          {SKILLS.map((g) => (
            <p key={g.group}>
              <b>{g.group}:</b> {g.items.join(" · ")}
            </p>
          ))}
        </details>
      </div>
    );
  }
  if (id === "experience") {
    return (
      <div className="note">
        <Art name="scoreboard" />
        <h2>season log</h2>
        <ol className="log">
          {EXPERIENCE.map((e, i) => (
            <li key={i}>
              <span className="when">{e.period}</span>
              <b>
                {e.role} · {e.org}
              </b>
              {e.bullets.map((b, j) => (
                <span key={j}>{b}</span>
              ))}
            </li>
          ))}
        </ol>
        <a className="btn" href={HERO.resumeHref}>
          download resume ↓
        </a>
      </div>
    );
  }
  return (
    <div className="note">
      <Art name="mailbox" />
        <h2>say hi</h2>
      <p>{CONTACT.note}</p>
      <p>
        <a className="link" href={`mailto:${CONTACT.email}`}>
          {CONTACT.email}
        </a>
      </p>
      <p>
        <a className="link" href={`https://${CONTACT.github}`}>
          {CONTACT.github}
        </a>
      </p>
      <p>
        <a className="link" href={`https://${CONTACT.linkedin}`}>
          {CONTACT.linkedin}
        </a>
      </p>
    </div>
  );
}

export default function Portfolio() {
  const [index, setIndex] = useState(0);
  const [project, setProject] = useState(0);
  const [score, setScore] = useState(0);
  const [shoot, setShoot] = useState(0);
  const [hint, setHint] = useState<string | null>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [started, setStarted] = useState(false);
  const sound = !useSyncExternalStore(subscribeMuted, isMuted, () => false);
  const [said, setSaid] = useState("hi, i'm jeffrey! ask me anything — or tell me where to go.");
  const [talking, setTalking] = useState(false);
  const [reaction, setReaction] = useState<Mood>("idle");
  const reactTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const react = useCallback((m: Mood, ms: number) => {
    if (reactTimer.current) clearTimeout(reactTimer.current);
    setReaction(m);
    reactTimer.current = setTimeout(() => setReaction("idle"), ms);
  }, []);
  const lock = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), 3000);
    return () => clearTimeout(t);
  }, []);

  const go = useCallback((i: number) => {
    const next = Math.max(0, Math.min(STATIONS.length - 1, i));
    setIndex((cur) => {
      if (cur !== next) {
        sfx.whoosh();
        setTimeout(sfx.scribble, 700);
      }
      return next;
    });
  }, []);
  const step = useCallback(
    (d: number) => {
      const now = performance.now();
      if (now - lock.current < 900) return;
      lock.current = now;
      setIndex((cur) => {
        const next = Math.max(0, Math.min(STATIONS.length - 1, cur + d));
        if (next !== cur) {
          sfx.whoosh();
          setTimeout(sfx.scribble, 700);
        }
        return next;
      });
    },
    []
  );
  const goTo = useCallback(
    (id: StationId) => go(STATIONS.findIndex((s) => s.id === id)),
    [go]
  );

  useEffect(() => {
    if (!started) return;
    const scrolls = (e: Event) => {
      const card = (e.target as HTMLElement)?.closest?.(".note");
      return !!card && card.scrollHeight > card.clientHeight + 1;
    };
    const wheel = (e: WheelEvent) => {
      if (scrolls(e)) return;
      if (Math.abs(e.deltaY) > 20) step(e.deltaY > 0 ? 1 : -1);
    };
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") step(1);
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") step(-1);
      if (e.key === " " && index === 0) {
        e.preventDefault();
        setShoot((n) => n + 1);
      }
    };
    let y0 = 0;
    const ts = (e: TouchEvent) => (y0 = e.touches[0].clientY);
    const te = (e: TouchEvent) => {
      if (scrolls(e)) return;
      const d = y0 - e.changedTouches[0].clientY;
      if (Math.abs(d) > 60) step(d > 0 ? 1 : -1);
    };
    const move = (e: MouseEvent) => setMouse({ x: e.clientX, y: e.clientY });
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("keydown", key);
    window.addEventListener("touchstart", ts, { passive: true });
    window.addEventListener("touchend", te, { passive: true });
    window.addEventListener("mousemove", move);
    return () => {
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      window.removeEventListener("touchstart", ts);
      window.removeEventListener("touchend", te);
      window.removeEventListener("mousemove", move);
    };
  }, [step, index, started]);

  // browsers only allow audio after a gesture
  useEffect(() => {
    const unlock = () => initAudio();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const toggleSound = () => {
    initAudio();
    const next = !isMuted();
    setMuted(next);
    if (!next) sfx.pop();
  };

  const station = STATIONS[index];

  useEffect(() => {
    if (started) {
      const t = setTimeout(() => react("wave", 1800), 900);
      return () => clearTimeout(t);
    }
  }, [index, started, react]);

  return (
    <main>
      <Sky />
      <Giant outfit={station.id} talking={talking} visible={started} mood={said === "…" ? "think" : reaction} />
      <Planet
        index={index}
        shootSignal={shoot}
        onShoot={() => setShoot((n) => n + 1)}
        onHint={setHint}
        onScore={() => {
          setScore((n) => n + 2);
          react("cheer", 2400);
        }}
      />

      <header className="top">
        <button className="logo" onClick={() => go(0)} aria-label="Jeffrey's World — home">
          <span>jeffrey&apos;s</span>
          <span>world</span>
        </button>
        <nav>
          {STATIONS.map((s, i) => (
            <button key={s.id} data-on={i === index} onClick={() => { sfx.click(); go(i); }}>
              {s.label}
            </button>
          ))}
          <button className="snd" onClick={toggleSound} aria-label={sound ? "Mute sound" : "Unmute sound"}>
            {sound ? "sound on" : "sound off"}
          </button>
        </nav>
      </header>

      {started && (
        <>
          <section className="stage" key={station.id}>
            <p className="where">
              <span>{index + 1}/{STATIONS.length}</span> {station.country}
            </p>
            <Panel id={station.id} project={project} onPick={setProject} />
          </section>

          <div className="score">
            <img src="/art/ball.png" alt="" />
            score <b>{score}</b>
          </div>
        </>
      )}

      {hint && (
        <div className="hint" style={{ left: mouse.x + 16, top: mouse.y + 14 }}>
          {hint}
        </div>
      )}

      {started && (
        <>
          <Bubble key={said} text={said} onTalk={setTalking} />
          <AskBar onGoto={goTo} onSay={setSaid} />
        </>
      )}
      <Loader done={started} />
    </main>
  );
}

/** Hand-drawn sun and drifting clouds behind the 3D world. */
function Sky() {
  return (
    <div className="sky" aria-hidden>
      <svg className="sun" viewBox="0 0 120 120" fill="none" strokeLinecap="round">
        <circle cx="60" cy="60" r="22" />
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return (
            <path
              key={i}
              d={`M${60 + Math.cos(a) * 32} ${60 + Math.sin(a) * 32} L${60 + Math.cos(a) * 46} ${60 + Math.sin(a) * 46}`}
            />
          );
        })}
        <path d="M46 56 q 4 -6 10 -2 M64 54 q 6 -4 10 2" />
      </svg>
      <svg className="cloud c1" viewBox="0 0 160 70" fill="none" strokeLinecap="round">
        <path d="M30 55 C8 55 8 28 30 28 C32 8 62 6 70 24 C86 14 110 22 106 40 C128 38 134 58 112 58 Z" />
      </svg>
      <svg className="cloud c2" viewBox="0 0 160 70" fill="none" strokeLinecap="round">
        <path d="M30 55 C8 55 8 28 30 28 C32 8 62 6 70 24 C86 14 110 22 106 40 C128 38 134 58 112 58 Z" />
      </svg>
    </div>
  );
}
