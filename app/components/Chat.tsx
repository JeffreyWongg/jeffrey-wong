"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { answer } from "../lib/answer";
import { chat, contact, pathTo, type Link, type Topic } from "../lib/content";
import MiniJeff, { type Mood } from "./MiniJeff";

type Line = { id: number; who: "me" | "you"; text: string; link?: Link; ai?: boolean; stayed?: boolean };

const TALK = 1200; // ms he looks like he is talking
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
const led = (href: string) => href.startsWith("/");

/** Takes the visitor to what the answer is about: a panel, the resume, or a lit-up part of the front page. */
function show(topic: Topic | null, go: (href: string) => void) {
  const href = topic?.link?.href;
  for (const drop of document.querySelectorAll<HTMLDetailsElement>(".drop[open]")) drop.open = false;
  if (href?.endsWith(".pdf")) {
    document.querySelector<HTMLAnchorElement>(`nav a[href="${href}"]`)?.click();
    return;
  }
  if (href?.startsWith("/")) return go(href);
  if (!topic?.at) return;
  if (document.querySelector(".panel")) {
    // the front page has to arrive first
    addEventListener("page", () => light(topic), { once: true });
    go("/");
  } else light(topic);
}

function light(topic: Topic) {
  const spot = document.querySelector<HTMLElement>(`[data-kind="${topic.at}"]`);
  if (!spot) return;
  const drop = topic.unfold ? spot.querySelector("details") : null;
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
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>([{ id: 0, who: "me", text: chat.hello }]);
  const [talking, setTalking] = useState(false);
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

  useEffect(() => {
    if (!talking) return;
    const timer = setTimeout(() => setTalking(false), TALK);
    return () => clearTimeout(timer);
  }, [talking, last.id]);

  // he stretches when the page opens, then settles
  useEffect(() => {
    rest.current = window.setTimeout(() => setMood("idle"), 5000);
    return () => clearTimeout(rest.current);
  }, []);

  // `lead` is false if the visitor clicked away while waiting, so they stay where they went
  const speak = (reply: Line, topic: Topic | null, lead = true) => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // the whole answer shows at once, so it never reads as cut off
    setTalking(!still);
    const seconds = Math.max(reply.text.length / 55 + 1.6, 5);
    if (topic?.scene) dispatchEvent(new CustomEvent("say", { detail: { scene: topic.scene, seconds } }));
    setMood(moods[topic?.scene ?? ""] ?? "idle");
    clearTimeout(rest.current);
    rest.current = window.setTimeout(() => setMood("idle"), seconds * 1000);
    if (lead) setTimeout(() => show(topic, (href) => router.push(href)), still ? 0 : 650);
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
    const source: Link | undefined = typeof place === "string" ? { label: chat.open, href: pathTo(place) } : undefined;
    const byAi = typeof say === "string" && say !== "";
    const reply: Line =
      byAi
        ? { id: id + 2, who: "me", text: String(say), ai: true, link: source }
        : topic && !passed
          ? { id: id + 2, who: "me", text: topic.say, link: topic.link }
          : { id: id + 2, who: "me", text: chat.lost[id % 4 === 1 ? 0 : 1], link: { label: chat.send, href: `mailto:${contact.email}?subject=${encodeURIComponent("a question from your site")}&body=${encodeURIComponent(q)}` } };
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
    router.push("/");
    setTimeout(() => inputRef.current?.focus(), 60);
  };

  return (
    <section ref={boxRef} className={open ? "chat open" : "chat"} aria-label="Ask Jeffrey" onPointerEnter={warm} onFocus={warm}>
      <MiniJeff mood={mood} talking={open && talking} />
      <div className="talk">
        <div className="bubble">
          {asked ? <p className="asked">{asked}</p> : null}
          <p className="said">
            {open ? last.text : chat.hello}
            {open && last.link && (last.stayed || !led(last.link.href)) ? (
              <a className="act" href={last.link.href} {...(/^http|pdf$/.test(last.link.href) ? { target: "_blank", rel: "noopener noreferrer" } : null)}>
                {last.link.label}
              </a>
            ) : null}
            {open && last.ai ? <small>{chat.byAi}</small> : null}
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
