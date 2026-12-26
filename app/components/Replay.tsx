"use client";

import Icon from "./Icon";

/** Plays the stadium fly-in. Hidden under Reduce motion. */
export default function Replay() {
  return (
    <button type="button" className="music replay" title="fly into the stadium" onClick={() => dispatchEvent(new Event("replay"))}>
      <Icon name="replay" size={13} />
      fly in
    </button>
  );
}
