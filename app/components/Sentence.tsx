import type { Mention } from "../lib/content";

function Name({ text, href, scene, caption, logo }: Mention) {
  const outside = href.startsWith("http");
  return (
    <a
      href={href}
      className={logo ? "name logo" : "name"}
      data-scene={scene}
      data-caption={caption}
      {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : null)}
    >
      {/* Decorative 16px marks: next/image would add script for nothing. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo ? <img src={logo} alt="" width={16} height={16} /> : null}
      {text}
    </a>
  );
}

export default function Sentence({ parts }: { parts: (string | Mention)[] }) {
  return <p>{parts.map((part) => (typeof part === "string" ? part : <Name key={part.text} {...part} />))}</p>;
}
