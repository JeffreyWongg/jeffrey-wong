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

export const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Is every sentence of a quote word for word from the facts? It may skip sentences, but not change one. `known` is already plain. */
export function quoted(quote: string, known: string) {
  const parts = quote.split(/\.{3}|…|[.!?:]\s+/).map(plain).filter(Boolean);
  return plain(quote).length > 3 && parts.every((part) => ` ${known} `.includes(` ${part} `));
}

const COMMON = new Set(["about", "after", "also", "best", "been", "better", "could", "does", "done", "ever", "from", "have", "here", "into", "just", "know", "like", "made", "make", "more", "most", "much", "part", "really", "some", "tell", "than", "that", "their", "them", "then", "there", "they", "this", "time", "used", "using", "very", "want", "were", "what", "when", "where", "which", "will", "with", "work", "would", "your"]);

/** The two sources a question has the most in common with. Rare words count for more than common ones. */
export function closest<T extends { slug: string; text: string }>(question: string, sources: T[]): T[] {
  const asked = [...new Set(words(question))].filter((w) => w.length > 3 && !COMMON.has(w));
  const pages = sources.map((source) => ({ source, has: new Set(words(`${source.slug} ${source.text}`)) }));
  return pages
    .map(({ source, has }) => ({
      source,
      score: asked.reduce((sum, w) => sum + (has.has(w) ? 1 / pages.filter((page) => page.has.has(w)).length : 0), 0),
    }))
    .filter(({ score }) => score >= 0.3)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map(({ source }) => source);
}
