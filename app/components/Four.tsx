import type { Spot } from "../lib/content";
import { Name } from "./Sentence";

/** Four things side by side, on the same four columns as the pictures: the name, and under it what it was. */
export default function Four({ label, items }: { label: string; items: Spot[] }) {
  return (
    <>
      <h2 className="key">{label}:</h2>
      <ul className="four">
        {items.map(({ note, ...item }) => (
          <li key={item.text}>
            <Name {...item} />
            <span>{note}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
