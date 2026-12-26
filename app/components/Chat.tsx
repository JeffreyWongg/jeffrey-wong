"use client";

import { useEffect, useRef, useState } from "react";
import { answer } from "../lib/answer";
import { chat, contact, type Link, type Topic } from "../lib/content";
import MiniJeff, { type Mood } from "./MiniJeff";

type Line = { id: number; who: "me" | "you"; text: string; link?: Link; ai?: boolean; stayed?: boolean };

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

/** Panels and the resume open by themselves, so those answers need no link. */
const led = (href: string) => href.startsWith("#") || href.endsWith(".pdf");

/** Where the word after `from` ends, so he talks in whole words and never stops on half of one. */
const wordEnd = (text: string, from: number) => {
  const space = text.indexOf(" ", from + 1);
  return space < 0 ? text.length : space;
};

/** Takes the visitor to what the answer is about: a panel, the resume, or a lit-up part of the front page. */
function show(topic: Pick<Topic, "link" | "at" | "unfold"> | null) {
  const href = topic?.link?.href;
  for (const drop of document.querySelectorAll<HTMLDetailsElement>(".drop[open]")) drop.open = false;
  if (href?.startsWith("#")) {
    // opening a panel moves the cursor there, so put it back for the next question
    const typing = document.activeElement;
    location.hash = href;
    if (typing instanceof HTMLInputElement) typing.focus({ preventScroll: true });
    return;
  }
  if (href?.endsWith(".pdf")) {
    document.querySelector<HTMLAnchorElement>(`main a[href="${href}"]`)?.click();
    return;
  }
  const spot = topic?.at ? document.querySelector<HTMLElement>(`[data-kind="${topic.at}"]`) : null;
  if (!spot) return;
  if (location.hash.length > 1) location.hash = "";
  const drop = topic?.unfold ? spot.querySelector("details") : null;
  if (drop) drop.open = true;
  spot.classList.remove("spot");
  requestAnimationFrame(() => {
    spot.classList.add("spot");
    const box = spot.getBoundingClientRect();
    if (box.top < 0 || box.bottom > innerHeight * 0.75) spot.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
  setTimeout(() => spot.classList.remove("spot"), 4000);
}

const prompts = chat.topics.filter((t): t is Topic & { ask: string } => !!t.ask);

export default function Chat() {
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
  const last = lines[lines.length - 1];
  const typing = typed < last.text.length;

  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => setTyped((n) => wordEnd(last.text, n)), PACE);
    return () => clearTimeout(timer);
  }, [typing, typed, last.text]);

  // he stretches when the page opens, then settles
  useEffect(() => {
    rest.current = window.setTimeout(() => setMood("idle"), 5000);
    return () => clearTimeout(rest.current);
  }, []);

  // `lead` is false if the visitor clicked away while waiting, so they stay where they went
  const speak = (reply: Line, topic: Topic | null, lead = true) => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTyped(still ? reply.text.length : 0);
    const seconds = Math.max((reply.text.split(" ").length * PACE) / 1000 + 1.6, 5);
    if (topic?.scene) dispatchEvent(new CustomEvent("say", { detail: { scene: topic.scene, seconds } }));
    setMood(moods[topic?.scene ?? ""] ?? "idle");
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => setMood("idle"), seconds * 1000);
    if (lead) setTimeout(() => show(topic), still ? 0 : 650);
  };

  const ask = async (question: string) => {
    const q = question.trim().slice(0, 200);
    if (!q || waiting) return;
    const topic = answer(q, chat.topics);
    // a longer question usually wants more than the scripted line, so that becomes the backup
    const scripted = topic && (q.split(/\s+/).length < 5 || topic.ask?.toLowerCase() === q.toLowerCase() || topic.keys.some((key) => key.includes(" ") && q.toLowerCase().includes(key)));
    const id = last.id + 1;
    const past = [...lines.slice(-20), { id, who: "you", text: q } satisfies Line];
    setDraft("");
    setOpen(true);
    here.current = true;
    if (matchMedia("(max-width: 719px) or (pointer: coarse)").matches) inputRef.current?.blur(); // put the keyboard away
    if (topic && scripted) {
      const reply: Line = { id: id + 1, who: "me", text: topic.say, link: topic.link };
      setLines([...past, reply]);
      if (topic.ask) setUsed([...used, topic.ask]);
      speak(reply, topic);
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
    let passed = false; // it was asked, and the answer isn't on the site
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, before }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) ({ say, place } = await res.json());
      passed = res.ok && !say;
    } catch {}
    // an AI answer opens the project or job it came from
    const source: Link | undefined = typeof place === "string" ? { label: chat.open, href: `#${place}` } : undefined;
    const byAi = typeof say === "string" && say !== "";
    const reply: Line =
      byAi
        ? { id: id + 2, who: "me", text: String(say), ai: true, link: source }
        : topic && !passed
          ? { id: id + 2, who: "me", text: topic.say, link: topic.link }
          : { id: id + 2, who: "me", text: chat.lost[id % 4 === 1 ? 0 : 1], link: { label: chat.send, href: `mailto:${contact.emails[0].address}?subject=${encodeURIComponent("a question from your site")}&body=${encodeURIComponent(q)}` } };
    reply.stayed = !here.current;
    setLines([...past, reply]);
    speak(reply, byAi ? { keys: [], say: "", link: source } : passed ? null : topic, here.current);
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
      // these only open the list they name, with nothing on top of it
      const list = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-open]")?.dataset.open : null;
      if (list) show({ at: list, unfold: true });
    };
    const onDown = (e: PointerEvent) => {
      if (e.target instanceof Node && !boxRef.current?.contains(e.target)) {
        setOpen(false);
        here.current = false;
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  const fresh = prompts.filter((t) => !used.includes(t.ask));

  const asked = open ? lines.findLast((line) => line.who === "you")?.text : null;
  const more = () => {
    setOpen(false);
    location.hash = "";
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  return (
    <section ref={boxRef} className={open ? "chat open" : "chat"} aria-label="Ask Jeffrey" onPointerEnter={warm} onFocus={warm}>
      <MiniJeff mood={mood} talking={open && typing} />
      <div className="talk">
        <div className="bubble">
          {asked ? <p className="asked">{asked}</p> : null}
          <p className="said">
            {open ? last.text.slice(0, typed) : chat.hello}
            {/* the rest holds its place, so the bubble opens at its full size */}
            {open && typing ? <span className="unsaid" aria-hidden="true">{last.text.slice(typed)}</span> : null}
            {open && last.link && !typing && (last.stayed || !led(last.link.href)) ? (
              <a className="act" href={last.link.href} {...(/^http|pdf$/.test(last.link.href) ? { target: "_blank", rel: "noopener noreferrer" } : null)}>
                {last.link.label}
              </a>
            ) : null}
            {open && last.ai && !typing ? <small>{chat.byAi}</small> : null}
          </p>
        </div>
        <p className="sr-only" aria-live="polite">
          {last.text}
        </p>
        <div className="asks">
          {(fresh.length ? fresh : prompts).slice(0, SHOWN).map((t) => (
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
          <input ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={chat.placeholder} aria-label="Ask Jeffrey a question" maxLength={200} autoComplete="off" enterKeyHint="send" />
          <button type="submit">ask</button>
        </form>
        <div className="dock">
          <button type="button" onClick={more}>
            {chat.again}
          </button>
          <button type="button" onClick={() => setOpen(false)}>
            {chat.shut}
          </button>
        </div>
      </div>
    </section>
  );
}
