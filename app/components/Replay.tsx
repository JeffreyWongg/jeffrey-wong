"use client";

import Icon from "./Icon";

/** Plays the stadium fly-in again. Hidden under Reduce motion. */
export default function Replay() {
  return (
    <button type="button" className="music replay" aria-label="Replay the intro" title="replay the intro" onClick={() => dispatchEvent(new Event("replay"))}>
      <Icon name="replay" size={13} />
    </button>
  );
}
