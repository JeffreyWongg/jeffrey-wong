import { experience, type Drop as Item } from "../lib/content";

/** A "more" button that opens short descriptions under a line. Plain HTML, so it works without JavaScript. */
export default function Drop({ items, about }: { items: (string | Item)[]; about: string }) {
  const list = items.flatMap((item): Item[] => {
    if (typeof item !== "string") return [item];
    const job = experience.find((e) => e.slug === item);
    return job ? [{ title: job.name, note: `${job.tag}, ${job.year}`, text: job.description, href: `#${job.slug}` }] : [];
  });
  return (
    <details className="drop" name="story">
      <summary>
        more<span className="sr-only"> about {about}</span>
      </summary>
      <div className="told">
        {list.map((item) => (
          <div key={item.title}>
            <p>
              {list.length > 1 ? <b>{item.title} </b> : null}
              <span className="soft">{item.note}</span>
            </p>
            <p>
              {item.text}{" "}
              {item.href ? (
                <a href={item.href} className="whole">
                  full page<span className="sr-only"> on {item.title}</span>
                </a>
              ) : null}
            </p>
          </div>
        ))}
      </div>
    </details>
  );
}
