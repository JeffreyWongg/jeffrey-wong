import { analytics } from "./content";

const ENOUGH = 100; // a smaller number makes the site look empty, so the footer waits (Jeffrey)

/**
 * How many visits the site has had, from Vercel Web Analytics. The token lives only on the server, and the number is
 * refreshed once an hour. Without a token, or if Vercel doesn't answer, there's no number and the footer leaves it out.
 */
export async function getVisits(): Promise<number | null> {
  const token = process.env.ANALYTICS_TOKEN;
  if (!token) return null;
  const query = new URLSearchParams({ projectId: process.env.VERCEL_PROJECT_ID ?? analytics.project, slug: analytics.team });
  try {
    const res = await fetch(`https://api.vercel.com/v1/query/web-analytics/visits/count?${query}`, {
      headers: { Authorization: `Bearer ${token}` },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.error(`visit count: Vercel answered ${res.status}`);
      return null;
    }
    // "visitors" counts a person once a day, however many pages they open
    const visits: unknown = (await res.json())?.data?.visitors;
    return typeof visits === "number" && visits >= ENOUGH ? visits : null;
  } catch {
    return null;
  }
}
