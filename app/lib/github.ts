import { github } from "./content";

export type Day = { date: string; level: number; count: number };
export type Contributions = { total: number; days: Day[] };

/** Reads the public contribution calendar. Returns null if GitHub is down or changes its markup. */
export async function getContributions(): Promise<Contributions | null> {
  try {
    const res = await fetch(`https://github.com/users/${github.user}/contributions`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const html = await res.text();

    const counts = new Map<string, number>();
    for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)/g)) {
      counts.set(id, Number.parseInt(text, 10) || 0);
    }

    const days: Day[] = [];
    for (const [cell] of html.matchAll(/<td[^>]*\bdata-date=[^>]*>/g)) {
      const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(cell)?.[1];
      const level = /data-level="([0-4])"/.exec(cell)?.[1];
      const id = /\bid="([^"]+)"/.exec(cell)?.[1];
      if (date && level && id) days.push({ date, level: Number(level), count: counts.get(id) ?? 0 });
    }
    if (days.length < 300) return null;
    days.sort((a, b) => a.date.localeCompare(b.date));
    return { total: days.reduce((sum, day) => sum + day.count, 0), days };
  } catch {
    return null;
  }
}
