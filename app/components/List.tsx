import { entries, experience, paper, type Drop as Item } from "../lib/content";
import Icon from "./Icon";

/** A front page group on a phone: one row each, with the place or the job on the right. Wide screens have the sentence
 * and its [more] instead, and globals.css shows only one of the two. */
export default function List({ title, items }: { title: string; items: (string | Item)[] }) {
  const rows = items.flatMap((item): Item[] => {
    if (typeof item !== "string") return [item];
    const e = entries.find((entry) => entry.slug === item);
    if (!e) return [];
    return [{ title: e === paper ? "IEEE Paper" : (e.short ?? e.name), note: e === paper ? "co-author" : experience.includes(e) ? e.tag.toLowerCase() : e.year.toLowerCase(), text: "", href: `#${e.slug}`, icon: e.icon }];
  });
  return (
    <div className="list">
      <h2 className="key">{title}</h2>
      <ul>
        {rows.map((row) => {
          const inside = (
            <>
              {row.icon ? <Icon name={row.icon} size={20} /> : null}
              {row.cups ? (
                <span className="cups">
                  {row.cups.map((colour, i) => (
                    <span key={i} className={colour}>
                      <Icon name="trophy" size={14} />
                    </span>
                  ))}
                </span>
              ) : null}
              <b>{row.title}</b>
              {row.note ? <span className="soft">{row.note}</span> : null}
              {row.text ? <small>{row.text}</small> : null}
            </>
          );
          return <li key={row.title}>{row.href ? <a href={row.href}>{inside}</a> : <div>{inside}</div>}</li>;
        })}
      </ul>
    </div>
  );
}
