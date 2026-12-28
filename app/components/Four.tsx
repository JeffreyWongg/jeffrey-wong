import type { Spot } from "../lib/content";
import Cups from "./Cups";
import { Name } from "./Sentence";

/** A short list, one line each and read left to right: the name, what it was, and when or for what. */
export default function Four({ label, items }: { label: string; items: Spot[] }) {
  return (
    <>
      <h2 className="key">{label}</h2>
      <ul className="four">
        {items.map(({ note, more, cups, ...item }) => (
          <li key={item.text}>
            <Name {...item} />
            <span>
              {cups ? <Cups colours={cups.colours} /> : null}
              {note}
            </span>
            <span className="also">{more}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
