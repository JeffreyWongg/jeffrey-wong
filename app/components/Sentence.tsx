import Link from "next/link";
import type { Mention, Sentence as Parts } from "../lib/content";
import Icon from "./Icon";

function Name({ text, href, ask, scene, caption, icon, quiet }: Mention) {
  const hover = { "data-scene": scene, "data-caption": caption };
  const look = quiet ? "quiet" : "name";
  const inside = (
    <>
      {icon ? <Icon name={icon} /> : null}
      {text}
    </>
  );
  if (ask) {
    return (
      <button type="button" className={look} data-ask={ask} {...hover}>
        {inside}
      </button>
    );
  }
  if (href?.startsWith("/")) {
    return (
      <Link href={href} className={look} {...hover}>
        {inside}
      </Link>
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
