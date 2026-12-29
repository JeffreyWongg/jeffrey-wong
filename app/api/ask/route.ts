import { agrees, dated, plain, quoted } from "../../lib/answer";
import { detail, facts, instructions, sources } from "../../lib/facts";

const MODEL = "openai/gpt-oss-120b"; // the 20b model mixed up which tool went with which job
const LONGEST = 200;
const LONGEST_ANSWER = 360;

const SHAPE = {
  type: "object",
  properties: { known: { type: "boolean" }, quotes: { type: "array", items: { type: "string" } }, say: { type: "string" } },
  required: ["known", "quotes", "say"],
  additionalProperties: false,
};
const KNOWN = plain(facts);
const NUMBERS = new Set(facts.match(/\d+(?:[.,]\d+)*/g));
const PLACES = sources.map((source) => ({ slug: source.slug, text: plain(source.text) }));

// A soft limit per server, to keep costs down. The hard limit is the spend cap in the Groq console.
const WINDOW = 10 * 60_000;
const EACH = 15;
const EVERYONE = 60;
const DAY = 24 * 60 * 60_000;
const DAILY = 150;
let today = { since: 0, count: 0 };
const recent = new Map<string, number[]>();
function allowed(who: string) {
  const since = Date.now() - WINDOW;
  let total = 0;
  for (const [key, times] of recent) {
    const kept = times.filter((t) => t > since);
    if (kept.length) recent.set(key, kept);
    else recent.delete(key);
    total += kept.length;
  }
  const mine = recent.get(who) ?? [];
  if (mine.length >= EACH || total >= EVERYONE) return false;
  if (Date.now() - today.since > DAY) today = { since: Date.now(), count: 0 };
  if (today.count >= DAILY) return false;
  today.count++;
  recent.set(who, [...mine, Date.now()]);
  return true;
}

const no = (status: number, full = false) => Response.json({ say: null, full }, { status });
const text = (value: unknown) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, LONGEST) : "");

/** Cuts a long answer at the end of a sentence, never in the middle. */
function shorten(say: string) {
  if (say.length <= LONGEST_ANSWER) return say;
  const end = say.slice(0, LONGEST_ANSWER).search(/[.!?](?=[^.!?]*$)/);
  return end > 0 ? say.slice(0, end + 1) : `${say.slice(0, LONGEST_ANSWER).replace(/\s\S*$/, "")}...`;
}

type Reply = { quotes: string[]; say: string };
const content = async (res: Response) => String((await res.json())?.choices?.[0]?.message?.content ?? "{}");

/** Lets an answer through only if it's backed by the facts. `wrong` says what to fix, when it's worth asking again. */
function check(raw: string, question: string): { reply?: Reply; wrong?: string } {
  let reply: { known?: unknown; quotes?: unknown; say?: unknown };
  try {
    reply = JSON.parse(raw);
  } catch {
    return {};
  }
  const { quotes, say } = reply;
  if (!reply.known || typeof say !== "string" || !say.trim() || !Array.isArray(quotes)) return {};
  // no real quote from the facts, no answer, and at least one has to be a phrase
  const backed = quotes.every((quote): quote is string => typeof quote === "string" && quoted(quote, KNOWN));
  if (!backed || !quotes.some((quote) => plain(quote).includes(" "))) return { wrong: "Your quotes were not word for word from the FACTS." };
  // every number has to be on the site
  if (!(say.match(/\d+(?:[.,]\d+)*/g) ?? []).every((n) => NUMBERS.has(n))) return { wrong: "You used a number that is not in the FACTS." };
  // he may say he's free anytime, but only the real Jeffrey agrees to a date
  if (dated(question) && agrees(say)) return { wrong: "You agreed to a date or a length. Only say you're free anytime and that they should email the details." };
  return { reply: { quotes, say } };
}

/** The chat's backup, for questions the script in content.ts can't answer. */
export async function POST(request: Request) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return no(503);

  // only this site may ask
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host")) return no(403);
  if (Number(request.headers.get("content-length") ?? 0) > 2000) return no(413);

  const raw = await request.text().catch(() => "");
  if (raw.length > 2000) return no(413);
  let body: unknown = null;
  try {
    body = JSON.parse(raw);
  } catch {}
  if (!body || typeof body !== "object") return no(400);
  const question = text("question" in body ? body.question : "");
  const before = text("before" in body ? body.before : "");
  if (!question) return no(400);
  if (!allowed(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local")) return no(429, true); // this one lasts up to ten minutes, unlike Groq's

  // the page he last talked about, so "what was hard about it?" has an "it"
  const on = "on" in body ? sources.find((source) => source.slug === body.on) : undefined;
  const reading = "reading" in body && body.reading === true; // that page is open in front of them
  const loose = /\b(it|its|that|this|they|there|them|one|here|you)\b/i.test(question);
  const more = detail(loose ? `${question} ${on?.slug ?? before}` : question);
  const asked = [
    `TODAY: ${new Date().toISOString().slice(0, 10)}`,
    before ? `EARLIER QUESTION, already answered. Use it only to work out words like "it" or "that": "${before}"` : "",
    on ? (reading ? `OPEN PAGE: ${on.name}` : `"It" most likely means: ${on.name}`) : "",
    `QUESTION: ${question}`,
  ].filter(Boolean).join("\n");
  const began = Date.now();
  try {
    const call = (again: { role: string; content: string }[] = [], ms = 6000) => fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: instructions }, // always the same, so Groq can reuse it
          ...(more ? [{ role: "system", content: `MORE FACTS\n${more}` }] : []),
          { role: "user", content: asked },
          ...again,
        ],
        temperature: 0.3,
        reasoning_effort: "low",
        include_reasoning: false,
        max_completion_tokens: 700,
        response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema: SHAPE } },
      }),
      signal: AbortSignal.timeout(ms),
    });
    let res = await call();
    // too many questions this minute: if the wait is short, try once more
    const wait = Number(res.headers.get("retry-after") ?? 99);
    if (res.status === 429 && wait <= 3) {
      await new Promise((done) => setTimeout(done, wait * 1000 + 100));
      res = await call();
    }
    if (res.status === 400) res = await call([], 3500); // now and then it breaks the answer's format
    if (!res.ok) {
      console.error("groq", res.status);
      return no(res.status === 429 ? 429 : 502);
    }
    let raw = await content(res);
    let checked = check(raw, question);
    // it knew the answer but quoted it carelessly, so it gets one more go, against the same rules
    if (checked.wrong && Date.now() - began < 5000) {
      const second = await call([{ role: "assistant", content: raw }, { role: "user", content: `${checked.wrong} Answer my question again, following every rule.` }], 3500).catch(() => null);
      if (second?.ok) {
        raw = await content(second);
        checked = check(raw, question);
      }
    }
    const reply = checked.reply;
    if (!reply) return Response.json({ say: null });
    const say = reply.say.replace(/[*_`#]/g, "").replace(/[\u2010\u2011]/g, "-").replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim();
    // the page that backs up the most of what he said, if it backs up at least half
    const hits = PLACES.map((p) => ({ slug: p.slug, n: reply.quotes.filter((quote) => quoted(quote, p.text)).length })).sort((a, b) => b.n - a.n)[0];
    const place = hits && hits.n * 2 >= reply.quotes.length ? hits : undefined;
    return Response.json({ say: shorten(say), place: place?.slug });
  } catch (error) {
    console.error("groq", error instanceof Error ? error.name : "failed");
    return no(502);
  }
}
