import { entries, experience, ways, type Drop as Item } from "../lib/content";

/** A "more" button with short descriptions: a card that floats over the page on desktop, so nothing moves, and an
 * unfolding row on phones. Plain HTML, so it works without JavaScript; PanelKeys adds Esc and click-away. */
export default function Drop({ items, about }: { items: (string | Item)[]; about: string }) {
  const list = items.flatMap((item): Item[] => {
    if (typeof item !== "string") return [item];
    const e = entries.find((entry) => entry.slug === item);
    if (!e) return [];
    return [{ title: e.short ?? e.name, note: (experience.includes(e) ? `${e.tag}, ${e.year}` : e.year).toLowerCase(), text: e.brief ?? e.oneLiner, href: `#${e.slug}` }];
  });
  return (
    <details className="drop" name="story">
      <summary>
        <span className="act shut">more</span>
        <span className="act open">less</span>
        <span className="sr-only"> about {about}</span>
      </summary>
      <div className="told">
        {list.map((item) => (
          <div key={item.title}>
            <p>
              <b>{item.title} </b>
              <span className="soft">{item.note}</span>
            </p>
            <p>{item.text}</p>
            {item.href ? (
              <a href={item.href} className="whole act" {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : null)}>
                {item.href.startsWith("http") ? ways.post : ways.page}<span className="sr-only"> on {item.title}</span>
              </a>
            ) : null}
          </div>
        ))}
      </div>
    </details>
  );
}
