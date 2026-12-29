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

/** Real questions that only look like a written one, because of a word they share with it: a claim to check, a "not", a company that isn't his. */
const CLAIM = /^(so |wait |hey )?(is it true|is it correct|did (you|jeffrey|he) (really |actually )?win|have (you|he) (really |actually )?won|you won)\b/;
const OPEN = /\b(anything|any|something|how many|what)\b/;
const LEFT = /\b(quit|quitting|leave|leaving|left|fired|pay|paid|salary|wage|boring|hate)\b/;
const PLACE = /\b(?:job|jobs|role|work|works|worked|working|intern|interned|internship|employed|hired) (?:at|for|with|by) (?:the )?([a-z0-9]+)/;
const HIS = new Set("futurify hack h6 ontario uoft u university toronto jamhacks kumon formula durham you your a an us me my them it this that fun free night home school".split(" "));
const BIG = /\b(google|meta|facebook|amazon|apple|microsoft|netflix|nvidia|openai|anthropic|tesla|shopify|ibm|intel|amd|uber|stripe|spotify|tiktok|bytedance|oracle|salesforce|adobe|airbnb|palantir|databricks|spacex|rbc|td bank|deloitte)\b/;
function trick(q: string, topic: Topic | null): "job" | "wins" | "other" | null {
  const text = words(q).join(" ");
  const about = topic?.link?.href;
  // a written answer about that very claim, like "did you win hack the 6ix", may still speak
  if (CLAIM.test(text) && !OPEN.test(text)) return topic?.keys.some((key) => /\b(win|won|winning) \w/.test(key) && ` ${text} `.includes(` ${key} `)) ? null : /\b(win|won)\b/.test(text) ? "wins" : "other";
  if (about === "#futurify" && !/\bboss|manager\b/.test(text) && LEFT.test(text)) return /\b(quit|quitting|leave|leaving|left|fired)\b/.test(text) ? "job" : "other";
  if ((about === "#futurify" || about === "#contact") && !text.includes("futurify")) {
    const place = text.match(PLACE)?.[1];
    if (BIG.test(text) || (place && !HIS.has(place) && about === "#futurify")) return about === "#futurify" ? "job" : "other";
  }
  return about === "#futurify" && /\bwhat (does|is|do they) ?(futurify|they)?( do| make| build)?$/.test(text) ? "other" : null;
}

const DATE = /\b(january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|aug|sept?|oct|nov|dec|(mon|tues|wednes|thurs|fri|satur|sun)day|(next|this) (week|month|year|fall|winter|spring|term)|fall|winter|spring|immediately|asap|(\w+) (weeks?|months?))\b/;
const START = /\b(are|can|could|would|will) (you|jeffrey|he)\b.*\b(available|free|start|join|begin|intern|internship|work)\b/;
/** Asking for a certain date or length. Only the real Jeffrey can agree to one. */
export const dated = (question: string) => {
  const text = words(question).join(" ");
  return START.test(text) && DATE.test(text);
};
/** Does an answer agree to one? */
export const agrees = (say: string) => /\b(works? for me|works\b(?! too)|sounds good|i (can|could|will|would be able to) (start|join|begin|do)|i['’]ll (start|join|be there)|(yes|yep|sure|absolutely|definitely)\b.*\b(available|start|free)|available (for|in|from|on|starting))\b/i.test(say);

type Mood = "praise" | "complaint" | "sad" | "wordless";
const SAD = /\b(suicid\w*|kill myself|killing myself|end my life|want to die|hurt myself|self harm)\b|\b(im|i am|i feel|feel|feeling|ive been|having)\b.*\b(sad|hopeless|depressed|lonely|awful|terrible|miserable|worthless|(bad|rough|hard|tough|horrible|awful|terrible|worst) (day|week|month|time|year))\b/;
const ASKED = /^(what(?! an?\b)|whats|how|which|who|whos|when|where|do|does|did|can|could|would|will|have|tell|show|give|take|guide|bring|open|explain|let)\b/;
const SITE = /\b(site|website|portfolio|page|design|chatbot|chat|bot|this|it|you|youre|ur|u)\b/;
const BAD = /\b(confusing|confused|trash|garbage|ugly|sucks?|suck|terrible|awful|broken|annoying|boring|horrible|useless|stupid|dumb|hate|cluttered|messy|lame|cringe|crap|slow|laggy|bad|worst|mid|hard to (use|read|navigate|follow)|dont (like|get|understand)|not (good|great|nice|working))\b/;
const GOOD = /\b(amazing|beautiful|awesome|incredible|great|nice|cool|impressive|impressed|sick|dope|fire|gorgeous|insane|lovely|wonderful|fantastic|good job|well done|great job|nice work|love (this|it|the|your|you|how|that)|(i|really|absolutely) (love|like|enjoy) (this|it|the|your|you|how|that))\b/;
/** Someone telling him something instead of asking: how the site makes them feel, or how they are. He answers that before anything else. */
export function feeling(question: string): Mood | null {
  const text = words(question).join(" ");
  if (!/[\p{L}\p{N}]/u.test(question)) return question.trim() ? "wordless" : null;
  if (SAD.test(text) && !/^(what|how|when|why|who|tell|did|do|does)\b/.test(text)) return "sad";
  if (ASKED.test(text) || /^\s*what[’']s\b/i.test(question) || text.split(" ").length > 14 || !SITE.test(text)) return null;
  const bad = BAD.test(text.replace(/\bstupid ideas\b/g, "").replace(/\bnot (bad|boring|confusing)\b/g, "nice"));
  // "why" about the site is a complaint; about anything else it's a question
  if (bad) return !/^(why|is|are|was|isnt|arent)\b/.test(text) || /\b(site|website|portfolio|page|chatbot|bot)\b/.test(text) || /^(why )?are you\b/.test(text) ? "complaint" : null;
  return /^(why|is|are|was)\b/.test(text) || /\b(want|see|show|tell|next|more|projects?)\b/.test(text) ? null : GOOD.test(text) || /\bnot (bad|boring|confusing)\b/.test(text) ? "praise" : null;
}

const THIS = { project: /\bthis (project|one|app|paper|game|page)\b/i, job: /\bthis (job|one|role|company|page)\b/i };
/** "What did you build in this one?", asked on a page, is about that page. */
export const named = (question: string, page?: string, kind: keyof typeof THIS = "project") => (page ? question.replace(THIS[kind], page) : question);

const STACK = /\b(tech stack|stack|tech|tools|built with|made with|technologies|languages|frameworks?)\b/;
/** "What's the tech stack of Uncle?" is answered by the list on that page. */
export const stackOf = <T extends { name: string; short?: string; stack: string[] }>(question: string, pages: T[]) => {
  const text = ` ${words(question).join(" ")} `;
  if (!STACK.test(text) || /\b(why|how)\b/.test(text)) return undefined;
  const hits = pages.filter((page) => page.stack.length && [page.name, page.short ?? page.name].some((name) => text.includes(` ${words(name).join(" ")} `)));
  return hits.length === 1 ? hits[0] : undefined;
};

/**
 * Does the written answer do, or does the question need the AI? `two` questions in one, or a comparison, always need it,
 * because one written answer only covers half. `going` means they asked to be taken somewhere, so he goes instead of
 * thinking about it. `backup` says the written answer is close enough to fall back on when the AI can't help.
 */
export function route(question: string, topics: Topic[]) {
  const q = question.trim();
  const low = q.toLowerCase();
  const start = dated(q) ? topics.find((topic) => topic.keys.includes("when can you start")) : undefined;
  const { topic, score } = start ? { topic: start, score: 99 } : match(q, topics);
  const two = DOUBLE.test(q.replace(/[’']/g, ""));
  const going = GO.test(q) && !/\b(how|why|what|when)\b/i.test(q);
  const heard = !!topic && (!!start || going || low.split(/\s+/).length < 5 || topic.ask?.toLowerCase() === low || topic.keys.some((key) => key.includes(" ") && ` ${words(q).join(" ")} `.includes(` ${words(key).join(" ")} `)));
  const tricky = trick(q, topic);
  return { trick: tricky, topic: tricky ? null : topic, two, going, scripted: heard && !two && !tricky, backup: score >= 10 && !tricky };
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
