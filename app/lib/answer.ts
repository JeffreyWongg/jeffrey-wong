import type { Topic } from "./content";

const words = (s: string) => s.toLowerCase().replace(/[’']s\b/g, "").replace(/[’']/g, "").replace(/[^a-z0-9+ ]+/g, " ").trim().split(/\s+/);

/** The topic whose keywords best match a question, and how well. Longer phrases count for more. */
export function match(question: string, topics: Topic[]): { topic: Topic | null; score: number } {
  const asked = words(question);
  const text = ` ${asked.join(" ")} `;
  let best: Topic | null = null;
  let top = 0;
  for (const topic of topics) {
    if (topic.ask && words(topic.ask).join(" ") === asked.join(" ")) return { topic, score: 99 };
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
  return { topic: best, score: top };
}
export const answer = (question: string, topics: Topic[]) => match(question, topics).topic;

const ASKING = "what|whats|how|why|when|where|who|which|do|did|does|have|has|are|is|can|could|would|should|will";
const DOUBLE = new RegExp(`\\?.*\\w.*\\?|\\b(and|also|plus)\\b,? (${ASKING})\\b|\\b(compare|compared|versus|vs|difference between)\\b`, "i");
const GO = /^(please |can you |could you |pls )?(take me|bring me|show me|go to|open|send me)\b/i;

/**
 * Does the written answer do, or does the question need the AI? `two` questions in one, or a comparison, always need it,
 * because one written answer only covers half. `going` means they asked to be taken somewhere, so he goes instead of
 * thinking about it. `backup` says the written answer is close enough to fall back on when the AI can't help.
 */
export function route(question: string, topics: Topic[]) {
  const q = question.trim();
  const low = q.toLowerCase();
  const { topic, score } = match(q, topics);
  const two = DOUBLE.test(q.replace(/[’']/g, ""));
  const going = GO.test(q) && !/\b(how|why|what|when)\b/i.test(q);
  const heard = !!topic && (going || low.split(/\s+/).length < 5 || topic.ask?.toLowerCase() === low || topic.keys.some((key) => key.includes(" ") && ` ${words(q).join(" ")} `.includes(` ${words(key).join(" ")} `)));
  return { topic, two, going, scripted: heard && !two, backup: score >= 10 };
}

const JOIN = new RegExp(`\\?\\s+|,? \\b(?:and|also|plus)\\b,? (?=(?:${ASKING})\\b)`, "i");
/** Two questions that both have a written answer get both, one after the other. Null when either half needs the AI. */
export function both(question: string, topics: Topic[]): Topic | null {
  const halves = question.replace(/[’']/g, "'").split(JOIN).map((half) => half.trim()).filter((half) => /\w/.test(half));
  if (halves.length !== 2) return null;
  const [one, two] = halves.map((half) => match(half, topics));
  // "it" in the second half is about the first one, and that's a real question
  if (!one.topic || !two.topic || one.topic === two.topic || one.score < 10 || two.score < 10 || /\b(it|that|this|they|them)\b/i.test(halves[1])) return null;
  return { ...one.topic, ask: undefined, say: `${one.topic.say} ${two.topic.say}` };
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
