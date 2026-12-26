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
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const KNOWN = plain(facts);
const NUMBERS = new Set(facts.match(/\d+(?:[.,]\d+)*/g));
const PLACES = sources.map((source) => ({ slug: source.slug, text: plain(source.text) }));

// A soft limit per server, to keep costs down. The hard limit is the spend cap in the Groq console.
const WINDOW = 10 * 60_000;
const EACH = 8;
const EVERYONE = 40;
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

const no = (status: number) => Response.json({ say: null }, { status });
const text = (value: unknown) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, LONGEST) : "");

/** Cuts a long answer at the end of a sentence, never in the middle. */
function shorten(say: string) {
  if (say.length <= LONGEST_ANSWER) return say;
  const end = say.slice(0, LONGEST_ANSWER).search(/[.!?](?=[^.!?]*$)/);
  return end > 0 ? say.slice(0, end + 1) : `${say.slice(0, LONGEST_ANSWER).replace(/\s\S*$/, "")}...`;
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
  if (!allowed(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local")) return no(429);

  const more = detail(`${question} ${before}`);
  try {
    const call = () => fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: instructions }, // always the same, so Groq can reuse it
          ...(more ? [{ role: "system", content: `MORE FACTS\n${more}` }] : []),
          { role: "user", content: before ? `(I asked before: "${before}")\n${question}` : question },
        ],
        temperature: 0.3,
        reasoning_effort: "low",
        include_reasoning: false,
        max_completion_tokens: 500,
        response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema: SHAPE } },
      }),
      signal: AbortSignal.timeout(6000),
    });
    let res = await call();
    // too many questions this minute: if the wait is short, try once more
    const wait = Number(res.headers.get("retry-after") ?? 99);
    if (res.status === 429 && wait <= 3) {
      await new Promise((done) => setTimeout(done, wait * 1000 + 100));
      res = await call();
    }
    if (!res.ok) {
      console.error("groq", res.status);
      return no(502);
    }
    const data = await res.json();
    const reply = JSON.parse(data?.choices?.[0]?.message?.content ?? "{}");
    // no real quote from the facts, no answer
    const backed = Array.isArray(reply.quotes) && reply.quotes.length > 0 && reply.quotes.every((quote: unknown) => typeof quote === "string" && plain(quote).length > 3 && KNOWN.includes(plain(quote)));
    // at least one quote has to be a phrase, and every number has to be on the site
    const solid = backed && reply.quotes.some((quote: string) => plain(quote).includes(" "));
    const counted = (String(reply.say).match(/\d+(?:[.,]\d+)*/g) ?? []).every((n) => NUMBERS.has(n));
    if (!reply.known || !solid || !counted || typeof reply.say !== "string" || !reply.say.trim()) return Response.json({ say: null });
    const say = reply.say.replace(/[*_`#]/g, "").replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim();
    const place = PLACES.find((p) => reply.quotes.some((quote: string) => p.text.includes(plain(quote))));
    return Response.json({ say: shorten(say), place: place?.slug });
  } catch (error) {
    console.error("groq", error instanceof Error ? error.name : "failed");
    return no(502);
  }
}
