import type { tiles } from "../lib/content";
import Cups from "./Cups";
import Tile from "./Tile";

/** Projects as pictures, four across, or two on a phone. `solo` is a page of its own, where links lead to other pages. */
export default function Tiles({ items, solo }: { items: typeof tiles; solo?: boolean }) {
  return (
    <ul className="tiles">
      {items.map((tile) => (
        <li key={tile.slug}>
          <a href={solo ? `/work/${tile.slug}` : `#${tile.slug}`} className="tile" data-scene={tile.scene} data-caption={tile.caption}>
            <div className="pic" data-say={tile.caption}>
              <Tile still={tile.still} />
            </div>
            <b>
              {tile.name}
              {tile.cups ? (
                <>
                  <Cups colours={tile.cups.colours} />
                  <span className="sr-only">, {tile.cups.say}</span>
                </>
              ) : null}
            </b>
            <span>{tile.line}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
