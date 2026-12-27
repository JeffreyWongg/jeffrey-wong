import type { Cups as Won } from "../lib/content";
import Icon from "./Icon";

/** Trophies for a win, in the colour of the place. */
export default function Cups({ colours, size = 13 }: { colours: Won["colours"]; size?: number }) {
  return (
    <span className="cups">
      {colours.map((colour, i) => (
        <span key={i} className={colour}>
          <Icon name="trophy" size={size} />
        </span>
      ))}
    </span>
  );
}
