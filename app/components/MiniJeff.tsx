export type Mood = "idle" | "wake" | "working" | "star" | "ball";

/** Jeffrey in pixels. Each mood is a strip of 30 frames in public/jeff, played in globals.css. */
export default function MiniJeff({ mood, talking }: { mood: Mood; talking: boolean }) {
  return <div className={talking ? "jeff talking" : "jeff"} data-mood={mood} aria-hidden="true" />;
}
