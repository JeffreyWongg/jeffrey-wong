import { experience, type Drop as Item } from "../lib/content";

/** A "more" button with short descriptions: a card that floats over the page on desktop, so nothing moves, and an
 * unfolding row on phones. Plain HTML, so it works without JavaScript; PanelKeys adds Esc and click-away. */
export default function Drop({ items, about, count }: { items: (string | Item)[]; about: string; count?: true }) {
  const list = items.flatMap((item): Item[] => {
    if (typeof item !== "string") return [item];
    const job = experience.find((e) => e.slug === item);
    return job ? [{ title: job.short ?? job.name, note: `${job.tag}, ${job.year}`.toLowerCase(), text: job.brief ?? job.description, href: `#${job.slug}` }] : [];
  });
  return (
    <details className="drop" name="story">
      <summary>
        <span className="act shut">{count ? `all ${list.length}` : "more"}</span>
        <span className="act open">less</span>
        <span className="sr-only"> {count ? about : `about ${about}`}</span>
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
              <a href={item.href} className="whole act">
                full page<span className="sr-only"> on {item.title}</span>
              </a>
            ) : null}
          </div>
        ))}
      </div>
    </details>
  );
}
