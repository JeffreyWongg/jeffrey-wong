import { instructions, UNKNOWN } from "../../lib/facts";

const MODEL = "openai/gpt-oss-20b";
const LONGEST = 200;
const LONGEST_ANSWER = 260;

// A soft limit per server, to keep costs down. The hard limit is the spend cap in the Groq console.
const WINDOW = 10 * 60_000;
const EACH = 8;
const EVERYONE = 60;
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

/** Pixel Jeffrey's backup brain, for questions the script in content.ts can't answer. */
export async function POST(request: Request) {
  const key = process.env.GROQ_API_KEY;
  if (!key) return no(503);

  // only this site may ask
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== request.headers.get("host")) return no(403);
  if (Number(request.headers.get("content-length") ?? 0) > 2000) return no(413);

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return no(400);
  const question = text("question" in body ? body.question : "");
  const before = text("before" in body ? body.before : "");
  if (!question) return no(400);
  if (!allowed(request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local")) return no(429);

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: instructions },
          { role: "user", content: before ? `(I asked before: "${before}")\n${question}` : question },
        ],
        temperature: 0.3,
        reasoning_effort: "low",
        include_reasoning: false,
        max_completion_tokens: 500,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error("groq", res.status);
      return no(502);
    }
    const data = await res.json();
    const raw: unknown = data?.choices?.[0]?.message?.content;
    if (typeof raw !== "string" || !raw.trim() || raw.includes(UNKNOWN)) return Response.json({ say: null });
    const say = raw.replace(/[*_`#]/g, "").replace(/\s*[—–]\s*/g, ", ").replace(/\s+/g, " ").trim();
    return Response.json({ say: shorten(say) });
  } catch (error) {
    console.error("groq", error instanceof Error ? error.name : "failed");
    return no(502);
  }
}
