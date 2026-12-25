"use client";

import { useEffect, useRef, useState } from "react";
import { answer } from "../lib/answer";
import { chat, contact, type Link, type Topic } from "../lib/content";

type Line = { id: number; who: "me" | "you"; text: string; link?: Link; ai?: boolean };

const SPEED = 18; // ms per letter
const SHOWN = 3;
const prompts = chat.topics.filter((t): t is Topic & { ask: string } => !!t.ask);

export default function Chat() {
  const [lines, setLines] = useState<Line[]>([{ id: 0, who: "me", text: chat.hello }]);
  const [typed, setTyped] = useState(chat.hello.length);
  const [draft, setDraft] = useState("");
  const [waiting, setWaiting] = useState(false);
  const [open, setOpen] = useState(false); // the log opens upwards during a conversation
  const boxRef = useRef<HTMLElement>(null);
  const [used, setUsed] = useState<string[]>([]);
  const logRef = useRef<HTMLDivElement>(null);
  const last = lines[lines.length - 1];
  const typing = typed < last.text.length;

  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => setTyped((n) => n + 1), SPEED);
    return () => clearTimeout(timer);
  }, [typing, typed]);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [lines, typed]);

  const speak = (reply: Line, topic: Topic | null) => {
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTyped(still ? reply.text.length : 0);
    const seconds = (reply.text.length * SPEED) / 1000 + 1.6;
    dispatchEvent(new CustomEvent("say", { detail: { scene: topic?.scene ?? "me", seconds: Math.max(seconds, topic?.scene ? 5 : 0) } }));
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
    if (topic && scripted) {
      const reply: Line = { id: id + 1, who: "me", text: topic.say, link: topic.link };
      setLines([...past, reply]);
      if (topic.ask) setUsed([...used, topic.ask]);
      speak(reply, topic);
      return;
    }
    // not in the script, so ask the backup brain; if that fails, point to the real Jeffrey
    setWaiting(true);
    setLines([...past, { id: id + 1, who: "me", text: chat.thinking }]);
    setTyped(chat.thinking.length);
    const before = lines.findLast((line) => line.who === "you")?.text;
    let say: unknown = null;
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, before }),
        signal: AbortSignal.timeout(10000),
      });
      if (res.ok) say = (await res.json()).say;
    } catch {}
    const reply: Line =
      typeof say === "string" && say
        ? { id: id + 2, who: "me", text: say, ai: true }
        : topic
          ? { id: id + 2, who: "me", text: topic.say, link: topic.link }
          : { id: id + 2, who: "me", text: chat.lost[id % 4 === 1 ? 0 : 1], link: { label: chat.send, href: `mailto:${contact.emails[0].address}?subject=${encodeURIComponent("a question from your site")}&body=${encodeURIComponent(q)}` } };
    setLines([...past, reply]);
    speak(reply, topic);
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
      if (e.target instanceof Node && !boxRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerdown", onDown);
    };
  }, []);

  const fresh = prompts.filter((t) => !used.includes(t.ask));

  return (
    <section ref={boxRef} className={open ? "chat open" : "chat"} aria-label="Chat with Jeffrey">
      <div className="log" ref={logRef} tabIndex={0} role="group" aria-label="Messages">
        {lines.map((line) => {
          const now = line === last;
          return (
            <p key={line.id} className={line.who}>
              {now ? line.text.slice(0, typed) : line.text}
              {line.link && !(now && typing) ? <a href={line.link.href} {...(/^http|pdf$/.test(line.link.href) ? { target: "_blank", rel: "noopener noreferrer" } : null)}>{line.link.label}</a> : null}
              {line.ai && !(now && typing) ? <small>{chat.byAi}</small> : null}
            </p>
          );
        })}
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
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={chat.placeholder} aria-label="Ask Jeffrey a question" maxLength={200} autoComplete="off" enterKeyHint="send" />
        <button type="submit">ask</button>
      </form>
    </section>
  );
}
