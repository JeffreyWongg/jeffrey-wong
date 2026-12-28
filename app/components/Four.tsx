import type { Spot } from "../lib/content";
import Cups from "./Cups";
import { Name } from "./Sentence";

/** Four things side by side, on the same four columns as the pictures: the name, and under it what it was. A trophy
 * sits with the prize it stands for, so the names all start at the edge. */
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
