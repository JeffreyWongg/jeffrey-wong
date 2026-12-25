import { github } from "../lib/content";
import { getContributions } from "../lib/github";

const month = new Intl.DateTimeFormat("en-CA", { month: "short", timeZone: "UTC" });
const full = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default async function CommitGraph() {
  const data = await getContributions();
  const href = `https://github.com/${github.user}`;
  if (!data) {
    return (
      <p>
        <a className="name" href={href} target="_blank" rel="noopener noreferrer">
          see my commits on github
        </a>
      </p>
    );
  }
  const weeks = Math.ceil(data.days.length / 7);
  const months = data.days
    .map((day, i) => ({ day, col: Math.floor(i / 7) + 1 }))
    .filter(({ day, col }) => day.date.endsWith("-01") && col < weeks - 1);
  return (
    <a className="commits" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${data.total} GitHub contributions in the last year`}>
      <span className="year">
      <span className="months" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)` }}>
        {months.map(({ day, col }) => (
          <span key={day.date} style={{ gridColumnStart: col }}>
            {month.format(new Date(day.date)).toLowerCase().replace(".", "")}
          </span>
        ))}
      </span>
      <span className="days" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)` }}>
        {data.days.map((day) => (
          <i key={day.date} data-level={day.level} data-caption={`${day.count || "no"} contribution${day.count === 1 ? "" : "s"}, ${full.format(new Date(day.date)).toLowerCase()}`} />
        ))}
      </span>
      </span>
      <span className="total">
        <b>{data.total}</b> contributions{" "}
        <br />
        in the last year
      </span>
    </a>
  );
}
