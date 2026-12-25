"use client";

import { useEffect, useRef, useState } from "react";
import { answer } from "../lib/answer";
import { chat, type Link, type Topic } from "../lib/content";

type Line = { id: number; who: "me" | "you"; text: string; link?: Link };

const SPEED = 18; // ms per letter
const SHOWN = 3;
const prompts = chat.topics.filter((t): t is Topic & { ask: string } => !!t.ask);

export default function Chat() {
  const [lines, setLines] = useState<Line[]>([{ id: 0, who: "me", text: chat.hello }]);
  const [typed, setTyped] = useState(chat.hello.length);
  const [draft, setDraft] = useState("");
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

  const ask = (question: string) => {
    const q = question.trim().slice(0, 200);
    if (!q) return;
    const topic = answer(q, chat.topics);
    const text = topic?.say ?? chat.lost[lines.length % 4 === 1 ? 0 : 1];
    const link = topic ? topic.link : { label: "contact", href: "#contact" };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = last.id + 1;
    setLines([...lines.slice(-20), { id, who: "you", text: q }, { id: id + 1, who: "me", text, link }]);
    setTyped(still ? text.length : 0);
    setDraft("");
    if (topic?.ask) setUsed([...used, topic.ask]);
    const seconds = (text.length * SPEED) / 1000 + 1.6;
    dispatchEvent(new CustomEvent("say", { detail: { scene: topic?.scene ?? "me", seconds: Math.max(seconds, topic?.scene ? 5 : 0) } }));
  };

  // names on the page can ask questions too
  const latest = useRef(ask);
  useEffect(() => {
    latest.current = ask;
  });
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-ask]") : null;
      if (el?.dataset.ask) latest.current(el.dataset.ask);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const fresh = prompts.filter((t) => !used.includes(t.ask));

  return (
    <section className="chat" aria-label="Chat with pixel Jeffrey">
      <div className="log" ref={logRef} tabIndex={0} role="group" aria-label="Messages">
        {lines.map((line) => {
          const now = line === last;
          return (
            <p key={line.id} className={line.who}>
              {now ? line.text.slice(0, typed) : line.text}
              {line.link && !(now && typing) ? <a href={line.link.href} {...(/^http|pdf$/.test(line.link.href) ? { target: "_blank", rel: "noopener noreferrer" } : null)}>{line.link.label}</a> : null}
            </p>
          );
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {last.text}
      </p>
      <div className="asks">
        {(fresh.length ? fresh : prompts).slice(0, SHOWN).map((t) => (
          <button key={t.ask} type="button" className="name" onClick={() => ask(t.ask)}>
            {t.ask}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
      >
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={chat.placeholder} aria-label="Ask pixel Jeffrey a question" maxLength={200} autoComplete="off" enterKeyHint="send" />
        <button type="submit">ask</button>
      </form>
    </section>
  );
}
