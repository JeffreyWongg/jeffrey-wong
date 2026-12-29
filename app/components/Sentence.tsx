import { Fragment } from "react";
import type { Mention, Sentence as Parts } from "../lib/content";
import Cups from "./Cups";
import Icon from "./Icon";

/** A small sign after a name that doesn't open a page here. */
export const Mark = ({ name }: { name: "out" | "talk" | "plus" }) => (
  <span className="mark" data-mark={name}>
    <Icon name={name} />
  </span>
);

export function Name({ text, href, ask, open, scene, caption, icon, quiet, cups }: Mention) {
  const hover = { "data-scene": scene, "data-caption": caption };
  const look = quiet ? "quiet" : "name";
  // what happens on a click, when it isn't a page here: it leaves the site, asks lil jeff, or opens a card
  const mark = ask ? "talk" : open ? "plus" : href?.startsWith("http") ? "out" : null;
  const inside = (
    <>
      {icon ? <Icon name={icon} /> : null}
      {cups ? (
        <>
          <span className="sr-only">{cups.say}: </span>
          <Cups colours={cups.colours} />
        </>
      ) : null}
      {text}
      {mark ? <Mark name={mark} /> : null}
    </>
  );
  if (ask || open) {
    return (
      <button type="button" className={look} data-ask={ask} data-open={open} {...hover}>
        {inside}
      </button>
    );
  }
  return (
    <a href={href} className={look} {...hover} {...(href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : null)}>
      {inside}
    </a>
  );
}

export default function Sentence({ parts }: { parts: Parts }) {
  return (
    <p>
      {parts.map((part) => {
        // a comma between two facts, which narrow screens turn into a new line
        if (typeof part === "string" && /^, \w/.test(part)) return <Fragment key={part}><span className="turn">, </span>{part.slice(2)}</Fragment>;
        if (typeof part === "string") return part;
        if ("key" in part) return <span key={part.key} className="key">{part.key}<i>: </i></span>;
        return <Name key={part.text} {...part} />;
      })}
    </p>
  );
}
