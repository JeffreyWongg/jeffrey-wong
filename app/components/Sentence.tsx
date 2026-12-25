import type { Mention, Sentence as Parts } from "../lib/content";
import Icon from "./Icon";

function Name({ text, href, ask, scene, caption, icon }: Mention) {
  const hover = { "data-scene": scene, "data-caption": caption };
  const inside = (
    <>
      {icon ? <Icon name={icon} /> : null}
      {text}
    </>
  );
  if (ask) {
    return (
      <button type="button" className="name" data-ask={ask} {...hover}>
        {inside}
      </button>
    );
  }
  return (
    <a href={href} className="name" {...hover} {...(href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : null)}>
      {inside}
    </a>
  );
}

export default function Sentence({ parts }: { parts: Parts }) {
  return <p>{parts.map((part) => (typeof part === "string" ? part : <Name key={part.text} {...part} />))}</p>;
}
