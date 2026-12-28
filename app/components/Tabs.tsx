import { chat, nav } from "../lib/content";
import Icon from "./Icon";

/** The menu on phones: lil jeff's desk, floating above the bottom edge with the pages on its front. It stays put, because
 * phone browsers hide their own bar on the way down, and if this one went too there would be nothing left to press. He
 * sits behind its right end (Chat.tsx listens for `data-chat`), one tap away. The 404 page has no chat, so there he stays out. */
export default function Tabs({ away, alone }: { away?: boolean; alone?: boolean }) {
  const [work, ...rest] = nav.map((item) => (
    <a key={item.label} href={away && item.href.startsWith("#") ? `/${item.href.slice(1)}` : item.href} data-tab={item.label}>
      <Icon name={item.icon ?? "folder"} size={22} />
      {item.label}
    </a>
  ));
  return (
    <nav className="tabs" aria-label="Tabs">
      <a href={away ? "/" : "#"} data-tab="home">
        <Icon name="home" size={22} />
        home
      </a>
      {work}
      {rest}
      {alone ? null : (
        <button type="button" data-chat="" data-tab="ask" aria-label={chat.poke}>
          <span className="tag" aria-hidden="true">
            {chat.greet[0]}
          </span>
          <span className="plate">{chat.tab}</span>
          <span className="face">
            <span className="jeff" />
          </span>
        </button>
      )}
    </nav>
  );
}
