"use client";

import { site } from "../lib/content";
import Icon from "./Icon";

/** Plays the stadium fly-in. Hidden under Reduce motion. */
export default function Replay() {
  return (
    <button type="button" className="music replay"  onClick={() => dispatchEvent(new Event("replay"))}>
      <Icon name="replay" size={13} />
      {site.replay}
    </button>
  );
}
