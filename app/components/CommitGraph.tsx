import { github } from "../lib/content";
import { getContributions, type Day } from "../lib/github";
import DayTip from "./DayTip";

const month = new Intl.DateTimeFormat("en-CA", { month: "short", timeZone: "UTC" });
const full = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** What each shade stands for, read from the real counts: GitHub picks the cut-offs from the busiest day. */
function scale(days: Day[]) {
  const shades = [1, 2, 3, 4].flatMap((level) => {
    const counts = days.filter((day) => day.level === level).map((day) => day.count);
    return counts.length ? [{ level, low: Math.min(...counts), high: Math.max(...counts) }] : [];
  });
  return [
    { level: 0, label: "0" },
    ...shades.map(({ level, low, high }, i) => {
      const next = shades[i + 1];
      if (!next) return { level, label: `${low}+` };
      // up to the next shade, unless a shade in between has no days yet
      const top = next.level === level + 1 ? next.low - 1 : high;
      return { level, label: top > low ? `${low}-${top}` : `${low}` };
    }),
  ];
}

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
    <div className="commits">
      <span className="year" aria-hidden="true">
      <span className="months" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)` }}>
        {months.map(({ day, col }) => (
          <span key={day.date} style={{ gridColumnStart: col }}>
            {month.format(new Date(day.date)).toLowerCase().replace(".", "")}
          </span>
        ))}
      </span>
      <span className="days" style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)` }}>
        {data.days.map((day) => (
          <i key={day.date} data-level={day.level} data-tip={`${day.count || "no"} contribution${day.count === 1 ? "" : "s"}, ${full.format(new Date(day.date)).toLowerCase()}`} />
        ))}
      </span>
      <DayTip />
      </span>
      <div className="total">
        <a href={href} target="_blank" rel="noopener noreferrer">
          <b>{data.total}</b> github contributions{" "}
          <br />
          in the last year
        </a>
        <p className="scale">
          <span className="sr-only">Contributions a day, from lightest to darkest: </span>
          {scale(data.days).map(({ level, label }) => (
            <span key={level}>
              <i data-level={level} />
              {label}
            </span>
          ))}
          <span aria-hidden="true">a day</span>
        </p>
      </div>
    </div>
  );
}
