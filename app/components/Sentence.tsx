import type { Mention, Sentence as Parts } from "../lib/content";

function Name({ text, href, ask, scene, caption, logo }: Mention) {
  const hover = { "data-scene": scene, "data-caption": caption };
  if (ask) {
    return (
      <button type="button" className="name" data-ask={ask} {...hover}>
        {text}
      </button>
    );
  }
  return (
    <a
      href={href}
      className={logo ? "name logo" : "name"}
      {...hover}
      {...(href?.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : null)}
    >
      {/* Decorative 16px marks: next/image would add script for nothing. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo ? <img src={logo} alt="" width={16} height={16} /> : null}
      {text}
    </a>
  );
}

export default function Sentence({ parts }: { parts: Parts }) {
  return <p>{parts.map((part) => (typeof part === "string" ? part : <Name key={part.text} {...part} />))}</p>;
}
