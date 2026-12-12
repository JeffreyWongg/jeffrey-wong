"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { STATIONS, type StationId } from "../lib/content";
import { sfx } from "../lib/sfx";

type Turn = { role: "user" | "assistant"; content: string };

const GOTO = /\[\[goto:(home|about|food|projects|experience|contact)\]\]/i;

// Instant navigation, so the world turns even if the model is slow or offline.
const KEYWORDS: [RegExp, StationId][] = [
  [/project|built|build|work on|courtvision|polymolt|beaver/i, "projects"],
  [/food|eat|cook|ramen|snack|hungry|restaurant/i, "food"],
  [/about|who are|who is|bio|yourself|jeffrey/i, "about"],
  [/experience|resume|job|intern|school|education/i, "experience"],
  [/contact|email|reach|hire|linkedin|github/i, "contact"],
  [/home|top|start|basketball|hoop/i, "home"],
];

const SUGGESTIONS = ["show me your projects", "what food do you love?", "how do i reach you?"];

/** Typewriter speech bubble — reports when the giant should be flapping his mouth. */
export function Bubble({ text, onTalk }: { text: string; onTalk: (b: boolean) => void }) {
  const [n, setN] = useState(text === "…" ? text.length : 0);
  useEffect(() => {
    if (text === "…") return;
    let i = 0;
    onTalk(true);
    const id = setInterval(() => {
      i++;
      setN(i);
      if (i % 2 === 0) sfx.talk();
      if (i >= text.length) {
        clearInterval(id);
        onTalk(false);
      }
    }, 28);
    return () => {
      clearInterval(id);
      onTalk(false);
    };
  }, [text, onTalk]);
  return (
    <div className="bubble" role="status">
      {text.slice(0, n)}
      <i />
    </div>
  );
}

export default function AskBar({
  onGoto,
  onSay,
}: {
  onGoto: (id: StationId) => void;
  onSay: (text: string) => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const history = useRef<Turn[]>([]);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focus = () => input.current?.focus();
    const slash = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement !== input.current) {
        e.preventDefault();
        focus();
      }
    };
    window.addEventListener("ask-focus", focus);
    window.addEventListener("keydown", slash);
    return () => {
      window.removeEventListener("ask-focus", focus);
      window.removeEventListener("keydown", slash);
    };
  }, []);

  async function ask(message: string) {
    message = message.trim();
    if (!message || busy) return;
    setText("");
    sfx.send();
    setBusy(true);
    onSay("…");

    const hit = KEYWORDS.find(([re]) => re.test(message));
    if (hit) onGoto(hit[1]);

    const prior = history.current.slice(-12);
    let reply: string;
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history: prior }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      const raw = data.reply ?? data.error ?? "something went wrong.";
      const m = raw.match(GOTO);
      if (m) onGoto(m[1].toLowerCase() as StationId);
      reply = raw.replace(GOTO, "").trim();
      history.current = [...prior, { role: "user", content: message }, { role: "assistant", content: reply }];
    } catch {
      reply = "hm, i can't reach my brain right now. try again?";
    }
    sfx.reply();
    onSay(reply);
    setBusy(false);
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void ask(text);
  }

  return (
    <div className="ask">
      <div className="ask-chips">
        {SUGGESTIONS.map((s) => (
          <button key={s} onClick={() => void ask(s)} disabled={busy}>
            {s}
          </button>
        ))}
      </div>
      <form onSubmit={submit}>
        <input
          ref={input}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={busy ? "thinking…" : `ask ${STATIONS.length ? "jeffrey" : ""} anything…  ( / )`}
          aria-label="Ask Jeffrey anything"
        />
        <button type="submit" disabled={busy || !text.trim()}>
          ask ✎
        </button>
      </form>
    </div>
  );
}
