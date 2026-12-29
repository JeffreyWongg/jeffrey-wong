"use client";

import { useEffect, useRef, useState } from "react";
import { both, route } from "../lib/answer";
import { chat, contact, experience, projects, tiles, type Link, type Topic } from "../lib/content";
import { greet, guide, undim, unlight } from "../lib/guide";
import { to } from "../lib/paths";
import { onward, tour as plan, type Stop } from "../lib/tour";
import MiniJeff, { type Mood } from "./MiniJeff";

type Line = { id: number; who: "me" | "you"; text: string; link?: Link; ai?: boolean; stayed?: boolean; trip?: { stops: Stop[]; at: number }; lost?: boolean; brief?: boolean };

const PACE = 38; // ms per word
const SHOWN = 3;
const moods: Partial<Record<string, Mood>> = { trophy: "star", ball: "ball", gym: "ball" };

/** Loads his other moods once someone looks like they might ask something. */
let warmed = false;
const warm = () => {
  if (warmed) return;
  warmed = true;
  for (const mood of ["idle", "working", "star", "ball"]) new Image().src = `/jeff/${mood}.webp`;
};

/** Notes about this visitor, kept in their own browser: whether he said hello this visit, and whether they've asked him anything. */
const noted = (store: "localStorage" | "sessionStorage", key: string, write = false) => {
  try {
    if (write) window[store].setItem(key, "1");
    return window[store].getItem(key) !== null;
  } catch {
    return true; // no storage, so don't risk greeting them over and over
  }
};

/** Panels and the resume open by themselves, so those answers need no link. */
const led = (href: string) => href.startsWith("#") || href.endsWith(".pdf");

/** Where the word after `from` ends, so he talks in whole words and never stops on half of one. */
const wordEnd = (text: string, from: number) => {
  const space = text.indexOf(" ", from + 1);
  return space < 0 ? text.length : space;
};

/** Opens a list on the front page, with nothing on top of it. */
function unfold(at: string) {
  const drop = document.querySelector<HTMLDetailsElement>(`[data-kind="${at}"] details`);
  if (!drop) return;
  if (location.hash.length > 1) location.hash = "";
  for (const other of document.querySelectorAll<HTMLDetailsElement>(".drop[open]")) other.open = false;
  drop.open = true;
  const spot = drop.checkVisibility() ? drop : drop.parentElement!; // on a phone the list is always open
  const box = spot.getBoundingClientRect();
  if (box.top < 0 || box.bottom > innerHeight * 0.75) spot.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

const small = () => matchMedia("(max-width: 719px) or (pointer: coarse)").matches;
/** Without open court beside the page, he keeps to the corner until someone wants him. */
const tight = () => matchMedia("(max-width: 1239px) or (pointer: coarse)").matches;

const prompts = chat.topics.filter((t): t is Topic & { ask: string } => !!t.ask);

/** `away` is the name of the page when he stands on one of its own. There he answers and leaves a link instead of
 * showing people around, because the parts of the front page aren't there to click. */
export default function Chat({ away }: { away?: string }) {
  const [lines, setLines] = useState<Line[]>([{ id: 0, who: "me", text: chat.hello }]);
  const [typed, setTyped] = useState(chat.hello.length);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [open, setOpen] = useState(false); // the bubble grows upwards during a conversation
  const here = useRef(false);
  const [mood, setMood] = useState<Mood>("wake");
  const rest = useRef(0);
  const boxRef = useRef<HTMLElement>(null);
  const [used, setUsed] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const handRef = useRef<HTMLDivElement>(null);
  const tour = useRef<AbortController | null>(null); // while he is showing someone around
  const [steps, setSteps] = useState<string[]>([]);
  const [door, setDoor] = useState<string | null>(null); // the link he is about to press in his own box
  const talkRef = useRef<HTMLDivElement>(null);
  const [side, setSide] = useState<"auto" | "up" | "down">("auto"); // is his dialog box showing? "auto" leaves it to the window's size
  const [page, setPage] = useState(away ?? ""); // what's open, so he doesn't offer to explain what they are reading
  const [turn, setTurn] = useState(0); // whose go it is on his tag
  const [about, setAbout] = useState<string | null>(null); // the question about what they last pointed at
  const [label, setLabel] = useState(chat.cursor); // what his cursor says
  const last = lines[lines.length - 1];
  const typing = typed < last.text.length;

  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => setTyped((n) => wordEnd(last.text, n)), PACE);
    return () => clearTimeout(timer);
  }, [typing, typed, last.text]);

  useEffect(() => {
    if (away) return;
    const look = () => {
      setPage(location.hash.slice(1));
      undim(); // his light belongs to the page it was on
    };
    look();
    addEventListener("hashchange", look);
    return () => removeEventListener("hashchange", look);
  }, [away]);

  // his tag goes round the questions once, then stays on the first
  const quiet = open || side === "up";
  useEffect(() => {
    if (quiet || turn > chat.hooks.length || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setTurn(turn + 1), turn ? 5000 : 7000);
    return () => clearTimeout(timer);
  }, [turn, quiet]);

  // and it picks up what someone is pointing at
  useEffect(() => {
    if (matchMedia("(pointer: coarse)").matches) return;
    let back = 0;
    const onOver = (e: PointerEvent) => {
      const href = e.target instanceof Element ? e.target.closest(".story a[href^='#']")?.getAttribute("href") : null;
      const ask = href && prompts.find((t) => t.link?.href === href && !chat.hooks.includes(t.ask))?.ask;
      if (!href) return;
      setAbout(ask || null);
      clearTimeout(back);
      back = window.setTimeout(() => setAbout(null), 8000);
    };
    document.addEventListener("pointerover", onOver);
    return () => {
      document.removeEventListener("pointerover", onOver);
      clearTimeout(back);
    };
  }, []);

  // the first hello, once a visit, and never to someone who already knows him
  useEffect(() => {
    const hand = handRef.current;
    if (away || !hand || location.hash || small() || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (noted("localStorage", "asked") || noted("sessionStorage", "met")) return;
    const run = new AbortController();
    let timer = 0;
    const start = () => {
      if (document.documentElement.dataset.intro || document.hidden) return void (timer = window.setTimeout(start, 400)); // not over the fly-in
      timer = window.setTimeout(() => {
        if (run.signal.aborted || scrollY > 40 || location.hash) return;
        noted("sessionStorage", "met", true);
        void greet(hand, run.signal, setLabel)
          .then(() => setTurn((n) => Math.max(n, 1)))
          .catch(() => {}) // they got on with it, so he does too
          .finally(() => setTimeout(() => setLabel(chat.cursor), 250));
      }, 1600);
    };
    start();
    const enough = () => run.abort();
    const ends = ["pointerdown", "keydown", "wheel"] as const;
    for (const name of ends) document.addEventListener(name, enough, { passive: true });
    return () => {
      enough();
      clearTimeout(timer);
      for (const name of ends) document.removeEventListener(name, enough);
    };
  }, [away]);

  // once the big picture he leans on has scrolled away, he waits in the corner
  const [low, setLow] = useState(false);
  useEffect(() => {
    const stage = document.querySelector("main > .stage");
    if (!stage) return;
    const watch = new IntersectionObserver(([entry]) => setLow(!entry.isIntersecting && entry.boundingClientRect.top < 0), { rootMargin: "-72px 0px 0px" });
    watch.observe(stage);
    return () => watch.disconnect();
  }, []);

  // he stretches when the page opens, then settles
  useEffect(() => {
    new Image().src = "/jeff/idle.webp"; // ready before the switch, or he would blink out for a moment
    rest.current = window.setTimeout(() => setMood("idle"), 5000);
    return () => clearTimeout(rest.current);
  }, []);

  // `lead` is false if the visitor clicked away while waiting, so they stay where they went
  const speak = (reply: Line, topic: Topic | null, question: string, lead = true, going = false) => {
    const touring = (reply.trip?.stops.length ?? 0) > 1;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTyped(still ? reply.text.length : 0);
    const seconds = Math.max((reply.text.split(" ").length * PACE) / 1000 + 1.6, 5);
    const scene = () => topic?.scene && dispatchEvent(new CustomEvent("say", { detail: { scene: topic.scene, seconds } }));
    setMood(moods[topic?.scene ?? ""] ?? "idle");
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => setMood("idle"), seconds * 1000);
    const goal = { href: topic?.link?.href, at: topic?.at, unfold: topic?.unfold, hint: `${question} ${reply.text}`, going, tour: touring, pressed: touring && question !== chat.tour && !!onward(question) };
    const hand = handRef.current;
    if (away || !lead || !hand || !(goal.at || (goal.href && led(goal.href)))) return void scene();
    const run = new AbortController();
    tour.current = run;
    const stopped = () => setLines((all) => all.map((line) => (line.id === reply.id ? { ...line, stayed: true } : line)));
    setTimeout(
      () =>
        guide(goal, hand, run.signal, (step) => (setSteps((all) => [...all, step]), setDoor(null)), scene, setDoor) // the picture changes when he gets there, not before
          .catch(stopped) // someone took over, so leave them a link instead
          .finally(() => {
            if (tour.current === run) tour.current = null;
            setDoor(null);
          }),
      still || goal.pressed ? 0 : 350,
    );
  };

  const ask = async (question: string) => {
    const q = question.trim().slice(0, 200);
    if (!q || waiting) return;
    noted("localStorage", "asked", true);
    // a tour: one page at a time, and they say when to move on
    const seen = lines.flatMap((line) => (line.link?.href.startsWith("#") ? line.link.href.slice(1) : []));
    const step = onward(q);
    const going = last.trip && step && last.trip.stops[last.trip.at + step] ? last.trip : null;
    const ended = !going && step > 0 && !!last.trip;
    // "next" at the end of a tour moves on to whatever they haven't seen yet
    const stops = going?.stops ?? plan(ended ? "show me more projects" : q, chat.topics, projects, experience, seen);
    const trip = stops?.length ? { stops, at: going ? going.at + step : 0 } : undefined;
    const stop = trip?.stops[trip.at];
    const heard = route(q, chat.topics);
    const pair = !stop && heard.two ? both(q, chat.topics) : null;
    const topic = stop?.topic ?? pair ?? heard.topic;
    // a longer question usually wants more than the scripted line, so that becomes the backup
    const scripted = topic && (stop || pair || heard.scripted);
    const id = last.id + 1;
    const past = [...lines.slice(-20), { id, who: "you", text: q } satisfies Line];
    tour.current?.abort();
    unlight();
    setSteps([]);
    setDoor(null);
    for (const drop of document.querySelectorAll<HTMLDetailsElement>(".drop[open]")) drop.open = false;
    setDraft("");
    setOpen(true);
    here.current = true;
    if (small()) inputRef.current?.blur(); // put the keyboard away
    if (topic && scripted) {
      const reply: Line = { id: id + 1, who: "me", text: stop && trip && trip.stops.length > 1 ? `${chat.stop(trip.at + 1, trip.stops.length, stop.name)} ${topic.say}` : topic.say, link: topic.link, trip };
      setLines([...past, reply]);
      if (topic.ask) setUsed([...used, topic.ask]);
      speak(reply, topic, q, true, heard.going);
      return;
    }
    // not in the script, so ask the backup brain; if that fails, point to the real Jeffrey
    setWaiting(true);
    clearTimeout(rest.current);
    setMood("working");
    setLines([...past, { id: id + 1, who: "me", text: chat.thinking }]);
    setTyped(chat.thinking.length);
    const before = lines.findLast((line) => line.who === "you")?.text;
    let say: unknown = null;
    let place: unknown = null;
    let busy = false;
    let full = false;
    let passed = false; // it was asked, and the answer isn't on the site
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, before, on: seen.at(-1) }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) ({ say, place } = await res.json());
      else full = (await res.json().catch(() => null))?.full === true;
      passed = res.ok && !say;
      busy = res.status === 429;
    } catch {}
    // an AI answer opens the project or job it came from
    const source: Link | undefined = typeof place === "string" ? { label: chat.open, href: `#${place}` } : undefined;
    const byAi = typeof say === "string" && say !== "";
    // a written answer steps in when the AI couldn't, if it's close to what they asked
    const backup = topic && heard.backup && (!passed || heard.two) ? topic : null;
    const reply: Line =
      byAi
        ? { id: id + 2, who: "me", text: String(say), ai: true, link: source }
        : backup
          ? { id: id + 2, who: "me", text: backup.say, link: backup.link, brief: true }
          : { id: id + 2, who: "me", text: full ? chat.full : busy ? chat.busy : chat.lost[id % 4 === 1 ? 0 : 1], link: { label: chat.send, href: `mailto:${contact.emails[0].address}?subject=${encodeURIComponent("a question from your site")}&body=${encodeURIComponent(q)}` } };
    reply.lost = !byAi && !backup;
    reply.stayed = !here.current;
    setLines([...past, reply]);
    // facts like hackathons have no page, so he goes where the scripted answer would
    speak(reply, byAi && source ? { keys: [], say: "", link: source } : backup, q, here.current);
    setOpen(true);
    setWaiting(false);
  };

  // names on the page can ask questions too
  const latest = useRef(ask);
  useEffect(() => {
    latest.current = ask;
  });
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-ask]") : null;
      if (el?.dataset.ask) void latest.current(el.dataset.ask);
      const list = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-open]")?.dataset.open : null;
      if (list) unfold(list);
      if (e.target instanceof Element && e.target.closest("[data-chat]")) {
        // his tab opens him, and closes him again
        const showing = talkRef.current?.checkVisibility();
        if (showing) {
          take();
          unlight();
        }
        setOpen(false);
        setSide(showing ? "down" : "up");
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!(e.target instanceof Node) || boxRef.current?.contains(e.target) || (e.target instanceof Element && e.target.closest("[data-chat]"))) return;
      take();
      if (!tight()) return setSide((now) => (now === "up" ? "down" : now)); // back to his desk
      setOpen(false); // there's no room for both
      setSide("down");
    };
    // the moment someone scrolls or clicks for themselves, he lets go
    const take = () => {
      here.current = false;
      tour.current?.abort();
      undim();
    };
    document.addEventListener("click", onClick);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("wheel", take, { passive: true });
    document.addEventListener("touchmove", take, { passive: true });
    return () => {
      document.removeEventListener("wheel", take);
      document.removeEventListener("touchmove", take);
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  // what recruiters want to know comes first, and never a question about the page they're on
  const fits = prompts.filter((t) => !page || t.link?.href !== `#${page}`).sort((a, b) => Number(b.ask === chat.first) - Number(a.ask === chat.first));
  const fresh = fits.filter((t) => !used.includes(t.ask));

  const trip = open && last.trip && last.trip.stops.length > 1 ? last.trip : null;
  const next = trip?.stops[trip.at + 1];
  const asked = open ? lines.findLast((line) => line.who === "you")?.text : null;
  const shut = () => {
    tour.current?.abort();
    unlight();
    setOpen(false);
  };
  const more = () => {
    shut();
    setSide("up");
    setTimeout(() => inputRef.current?.focus(), 60);
  };
  const leave = () => {
    shut();
    setSide("down");
  };
  const hook = about ?? (turn ? chat.hooks[(turn - 1) % chat.hooks.length] : null);
  const poke = (e: React.MouseEvent) => {
    warm();
    if (hook && e.target instanceof Element && e.target.closest(".tag")) return void ask(hook);
    if (!open && side !== "up") return more();
    // he likes the attention
    const tricks: Mood[] = ["star", "ball", "wake"];
    setMood((now) => tricks[(tricks.indexOf(now) + 1) % tricks.length]);
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => setMood("idle"), 5000);
  };

  return (
    <>
      <section
        ref={boxRef}
        className={open ? "chat open" : side === "up" ? "chat up" : "chat idle"}
        data-side={side}
        data-low={low ? "" : undefined}
        aria-label="Ask lil jeff"
        onPointerEnter={warm}
        onFocus={warm}
        onMouseDown={(e) => {
          // on phones the box moves when the input loses focus, and the tap would land beside the button
          if (e.target instanceof Element && e.target.closest(".asks, form button")) e.preventDefault();
        }}
        onKeyDown={(e) => {
          if (e.key !== "Escape" || (!open && side !== "up")) return;
          e.preventDefault();
          leave();
        }}
      >
        <div ref={talkRef} className="talk">
          <button type="button" className="leave act" onClick={leave}>
            {open ? chat.shut : chat.hide}
          </button>
          {asked && !trip ? <p className="asked">{asked}</p> : null}
          <p className="said" key={open ? "answer" : "hello"}>
            {open ? last.text.slice(0, typed) : chat.hello}
            {/* the rest holds its place, so the box opens at its full size */}
            {open && typing ? <span className="unsaid" aria-hidden="true">{last.text.slice(typed)}</span> : null}
            {open && last.link && !typing && (away || last.stayed || !led(last.link.href)) ? (
              <a className="act" href={to(last.link.href, !!away)} {...(/^http|pdf$/.test(last.link.href) ? { target: "_blank", rel: "noopener noreferrer" } : null)}>
                {last.link.label}
              </a>
            ) : null}
            {open && (last.ai || last.brief) && !typing ? <small>{last.ai ? chat.byAi : chat.brief}</small> : null}
          </p>
          {open && door ? (
            <a className="stop name door" href={door}>
              {chat.door([...projects, ...experience].find((e) => `#${e.slug}` === door)?.name ?? door.slice(1))}
            </a>
          ) : null}
          {open && steps.length ? (
            <ol className="steps">
              {steps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          ) : null}
          {trip ? (
            <div className="trip">
              <span className="pips" aria-hidden="true">
                {trip.stops.map((stop, i) => (
                  <i key={stop.name} data-on={i <= trip.at ? "" : undefined} />
                ))}
              </span>
              {trip.at ? (
                <button type="button" className="act" onClick={() => void ask("back")}>
                  {chat.back}
                </button>
              ) : null}
              <button type="button" className="stop name" onClick={() => void ask(next ? "next" : chat.further.ask)}>
                {next ? chat.next(tiles.find((tile) => `#${tile.slug}` === next.topic.link?.href)?.name ?? next.name) : chat.further.label}
              </button>
            </div>
          ) : null}
          {open && last.lost ? (
            <button type="button" className="stop name" onClick={() => void ask(chat.instead)}>
              {chat.instead}
            </button>
          ) : null}
          <p className="sr-only" aria-live="polite">
            {open ? last.text : null}
          </p>
          <div className="asks" hidden={!!trip}>
            {lines.some((line) => line.trip) ? null : (
              <button type="button" className="name first" onClick={() => void ask(chat.tour)}>
                {chat.tour}
              </button>
            )}
            {(fresh.length ? fresh : fits).slice(0, lines.some((line) => line.trip) ? SHOWN : SHOWN - 1).map((t) => (
              <button key={t.ask} type="button" className="name" onClick={() => void ask(t.ask)}>
                {t.ask}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void ask(draft);
            }}
          >
            <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={chat.placeholder} aria-label="Ask lil jeff a question" maxLength={200} autoComplete="off" enterKeyHint="send" />
            <button type="submit">ask</button>
          </form>
          <div className="dock">
            <button type="button" onClick={more}>
              {chat.again}
            </button>
          </div>
        </div>
        <button type="button" className="me" aria-label={chat.poke} onClick={poke}>
          <span className="tag" key={hook} data-hook={hook ? "" : undefined} aria-hidden="true">
            {hook ?? chat.tag}
          </span>
          <MiniJeff mood={mood} talking={open && typing} />
        </button>
      </section>
    <div className="beam" aria-hidden="true" />
    <div ref={handRef} className="hand" aria-hidden="true">
      <svg viewBox="0 0 11 16" width="22" height="32" shapeRendering="crispEdges">
        <path className="edge" d="M0 0h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H7v1h1v2h1v2H6v-2H5v-2H4v1H3v1H2v1H0z" />
        <path className="fill" d="M1 2h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1H6v2h1v2h1v1H7v-1H6v-2H5v-2H4v1H3v1H2v1H1z" />
      </svg>
      <span>{label}</span>
    </div>
    </>
  );
}
