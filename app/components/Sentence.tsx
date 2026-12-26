import type { Mention, Sentence as Parts } from "../lib/content";
import Icon from "./Icon";

function Name({ text, href, ask, open, scene, caption, icon, quiet, page }: Mention) {
  const hover = { "data-scene": scene, "data-caption": caption };
  const look = quiet ? (page ? "quiet page" : "quiet") : "name";
  const inside = (
    <>
      {icon ? <Icon name={icon} /> : null}
      {text}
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
  return <p>{parts.map((part, i) => (part === " " ? <span key={i} className="gap"> </span> : typeof part === "string" ? part : <Name key={part.text} {...part} />))}</p>;
}
