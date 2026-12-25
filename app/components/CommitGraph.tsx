import { github } from "../lib/content";
import { getContributions } from "../lib/github";
import DayTip from "./DayTip";

const month = new Intl.DateTimeFormat("en-CA", { month: "short", timeZone: "UTC" });
const full = new Intl.DateTimeFormat("en-CA", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export default async function CommitGraph() {
  const data = await getContributions();
  const href = `https://github.com/${github.user}`;
  if (!data) {
    return (
      <p className="commits">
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
          <span className="sr-only">Darker squares are busier days, from </span>0
          <span className="ramp" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((level) => (
              <i key={level} data-level={level} />
            ))}
          </span>
          <span className="sr-only"> to </span>
          {Math.max(...data.days.map((day) => day.count))} a day
        </p>
      </div>
    </div>
  );
}
