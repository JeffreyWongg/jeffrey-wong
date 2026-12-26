import type { Topic } from "./content";

const words = (s: string) => s.toLowerCase().replace(/[’']s\b/g, "").replace(/[’']/g, "").replace(/[^a-z0-9+ ]+/g, " ").trim().split(/\s+/);

/** Finds the topic whose keywords best match a question. Longer phrases count for more. */
export function answer(question: string, topics: Topic[]): Topic | null {
  const asked = words(question);
  const text = ` ${asked.join(" ")} `;
  let best: Topic | null = null;
  let top = 0;
  for (const topic of topics) {
    if (topic.ask && words(topic.ask).join(" ") === asked.join(" ")) return topic;
    let score = 0;
    for (const raw of topic.keys) {
      const key = words(raw).join(" ");
      if (text.includes(` ${key} `)) score += key.length + key.split(" ").length * 3 + (topic.link?.href === `#${key}` ? 8 : 0); // a project's own name wins
      // forgive endings and half-typed words, but only on longer ones
      else if (key.length > 4 && !key.includes(" ") && asked.some((w) => w.length > 4 && (w.startsWith(key) || key.startsWith(w)))) score += 4;
    }
    if (score > top) {
      top = score;
      best = topic;
    }
  }
  return best;
}
