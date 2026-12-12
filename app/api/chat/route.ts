import { NextResponse } from "next/server";

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_REQUESTS = 8;
const MAX_MESSAGE_LEN = 2000;

// In-memory per-instance limiter — fine for a single-server portfolio,
// not a substitute for a real store if this ever runs multi-instance.
const requestLog = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (requestLog.get(ip) ?? []).filter(
    (t) => now - t < RATE_WINDOW_MS
  );
  recent.push(now);
  requestLog.set(ip, recent);
  return recent.length > RATE_MAX_REQUESTS;
}

const SYSTEM_PROMPT = `You are the assistant inside Jeffrey Wong's portfolio, "Jeffrey's World": a hand-drawn 3D planet where each part of the portfolio is its own little country. The six spots are: home (Hoop Land, a basketball court), about (Home Sweet Home, a house), food (Snack Town, a food truck and picnic table), projects (Tech Valley, a desk), experience (Scoreboard City), contact (Mailbox Bay).
Jeffrey likes basketball, food and technology. Projects: CourtVision (basketball / computer vision), Polymolt (multiplayer game engine), BeaverTrails (trail conditions app).
Keep replies short, friendly and casual: one to three sentences, lowercase is fine. Do not use markdown.
When the user asks to see, go to, or learn about one of the spots, end your reply with exactly one tag that moves the camera: [[goto:home]], [[goto:about]], [[goto:food]], [[goto:projects]], [[goto:experience]] or [[goto:contact]].
If you don't know a detail about Jeffrey, say so instead of inventing it.`;

export async function POST(req: Request) {
  const key = process.env.GROQ_API_KEY ?? process.env.CHAT_API_KEY;
  if (!key) {
    return NextResponse.json(
      {
        error:
          "Server missing API key. Add it to .env.local and restart the dev server.",
      },
      { status: 503 }
    );
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Try again in a few minutes." },
      { status: 429 }
    );
  }

  let body: { message?: string; history?: ChatMessage[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json({ error: "message is required." }, { status: 400 });
  }
  if (message.length > MAX_MESSAGE_LEN) {
    return NextResponse.json(
      { error: `Message too long (max ${MAX_MESSAGE_LEN} characters).` },
      { status: 400 }
    );
  }

  const prior = Array.isArray(body.history) ? body.history : [];
  const history: ChatMessage[] = prior
    .filter(
      (m): m is ChatMessage =>
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string"
    )
    .slice(-12);

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...history,
    { role: "user", content: message },
  ];

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      // llama-3.3-70b-versatile was decommissioned from Groq's catalog —
      // verified against GET /openai/v1/models with this key before picking
      // a replacement, rather than guessing a model name.
      model: "openai/gpt-oss-120b",
      messages,
      max_tokens: 2048,
      temperature: 0.65,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    return NextResponse.json(
      { error: `Upstream error (${res.status}): ${errText.slice(0, 500)}` },
      { status: 502 }
    );
  }

  const data = (await res.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const reply =
    data.choices?.[0]?.message?.content?.trim() || "No response from model.";
  return NextResponse.json({ reply });
}
