// The court, in feet, with the middle at 0,0. The page background and the loading screen both draw this one.
export const CELL = 4; // one dot every 4 CSS pixels
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => ((n + 0.5) / 16) * 255);

/** On a tall window the court stands on its end, so a phone shows all of it. */
export const upright = (w: number, h: number) => h > w * 1.1;

/** Dots per foot. An NBA court is 94 by 50 feet, with room around it for what's painted on the sidelines. */
export const courtScale = (w: number, h: number) => (upright(w, h) ? Math.min(h / 104, w / 51) : Math.min(w / 104, h / 60));

/** 0 behind the words, 1 out in the open. */
export const open = (x: number, width: number, half: number) => Math.min(1, Math.max(0, (Math.abs(x - width / 2) - half) / 150));

/** Is there open court beside the page? */
export const isRoomy = (width: number, half: number) => width / 2 - half > 200;

/** How much of the court shows at x. Without open court beside the page, it shows through behind the words instead, thinner. */
export const shows = (x: number, width: number, half: number) => (isRoomy(width, half) ? open(x, width, half) : 0.7);

/** Where the way in wants the players, and how they look there. On the screen, distances are CSS pixels from the middle of the window. */
export type Show = {
  /** from a place on the floor, in feet, to the place on the screen, and how big things are there: 1 is the page's own size */
  place: (x: number, y: number) => [number, number, number];
  night: boolean; // the arena is dark even when the page is light
  bright: number; // 1 is full strength, 0 is how the page shows them
  arrived: number; // how much of the real court is there, with its fans and its referee
};

/**
 * What the way in shares with CourtLines.tsx. It sets the house lights and says where the players go, and the court
 * paints them; null leaves both to the court. `lineup` has the players wait round the edge, one of them with the ball near a
 * place on the screen; `begin` starts the game, `give` takes that ball away and says where it was, and `free` leaves them to
 * it. `play` moves the game on by some seconds and draws it.
 */
export const house: {
  lights: number | null;
  show: Show | null;
  paint: (() => void) | null;
  lineup: ((x: number, y: number) => void) | null;
  begin: (() => void) | null;
  give: (() => [number, number]) | null;
  free: (() => void) | null;
  play: ((seconds: number) => void) | null;
} = { lights: null, show: null, paint: null, lineup: null, begin: null, give: null, free: null, play: null };

/** Line width in dots, and how bright: a soft edge, then the line itself. */
export const STROKES: [number, number][] = [[5, 0.14], [1.6, 0.95]];

type Point = [number, number];
const arc = (x: number, y: number, r: number, from: number, to: number): Point[] => {
  const n = Math.max(8, Math.ceil((Math.abs(to - from) * r) / 1.5));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
};
/** Straight lines get points along them too, so they bend right in perspective. */
const path = (...corners: Point[]): Point[] =>
  corners.flatMap((b, i) => {
    if (!i) return [b];
    const a = corners[i - 1];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4));
    return Array.from({ length: n }, (_, k): Point => [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n]);
  });

const bend = Math.asin(22 / 23.75);
export const LINES: Point[][] = [
  path([0, -25], [0, 25]),
  arc(0, 0, 6, 0, Math.PI * 2),
  path([-47, -25], [47, -25], [47, 25], [-47, 25], [-47, -25]),
  ...[-1, 1].flatMap((e) => {
    const flip = (points: Point[]): Point[] => points.map(([x, y]) => [x * e, y]);
    return [
      path([47 * e, -8], [28 * e, -8], [28 * e, 8], [47 * e, 8]),
      arc(28 * e, 0, 6, 0, Math.PI * 2),
      flip([...path([47, -22], [41.75 - Math.cos(bend) * 23.75, -22]), ...arc(41.75, 0, 23.75, Math.PI + bend, Math.PI - bend), ...path([41.75 - Math.cos(bend) * 23.75, 22], [47, 22])]),
      arc(41.75 * e, 0, 0.75, 0, Math.PI * 2),
    ];
  }),
];

/** The small markings a real court has. Only ever drawn as thin lines, or they'd smudge. */
export const MARKS: Point[][] = [
  arc(0, 0, 2, 0, Math.PI * 2),
  ...[-1, 1].flatMap((e) => [
    path([43 * e, -3], [43 * e, 3]), // backboard
    arc(41.75 * e, 0, 4, Math.PI / 2, Math.PI / 2 + e * Math.PI), // no-charge arc
    ...[-1, 1].flatMap((side) => [
      ...[40, 36, 33, 30].map((x) => path([x * e, 8 * side], [x * e, 9.2 * side])), // where rebounders stand
      path([19 * e, 25 * side], [19 * e, 21.5 * side]), // coach's box
    ]),
  ]),
];
