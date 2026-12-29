import type { Topic } from "./content";

export type Stop = { name: string; topic: Topic };
type Page = { slug: string; name: string; oneLiner: string; description: string; result?: string; stack: string[] };

const list = (s: string) => new Set(s.split(" "));
const PROJECTS = list("projects apps builds creations");
const JOBS = list("jobs roles experience experiences employers positions career");
const SITE = list("tour around site website portfolio everything start begin first");
const ONE = list("project job role app"); // "your best project" is a question about one, not a tour
const ALL = list("all every each everything whole entire everyone both");
const MORE = list("another more rest other others else remaining different");
const PICK = list("best top favorite favourite coolest main biggest greatest");
const FEW: Record<string, number> = { couple: 2, few: 3, some: 3, several: 3, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };
/** Words that don't change what's being asked for. */
const FILLER = list(
  "a an the me my i im id ill us we you u your ur youve youre yours jeffrey jeffreys jeff lil of to and or then through thru threw about on in at by for with from up off over them those these this that thats it its eme em al teh one ones by please pls plz can could would will should want wanna like love let lets hey hi yo hello ok okay so just now quick quickly really cool good great interesting made make built build done do did does have has had got is are was were be been there here what whats which where any only give show guide walk take bring lead run pick choose list see look view check hear tell talk explain describe present introduce go going get know summarize find visit open browse explore time order minute past previous far ever use uses used using which",
);
const VOCAB = [...new Set([...PROJECTS, ...JOBS, ...SITE, ...ONE, ...ALL, ...MORE, ...PICK, ...Object.keys(FEW), ...FILLER])];
/** Real words that sit one letter from something above. */
const REAL = list("alone learn learned hard hate fail failed hire team well paid worst proud people open source money write wrote happy lead real");
const split = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9+]+/g, " ").trim().split(" ").filter(Boolean);

/** How many slips apart two words are: letters added, missing, wrong, or swapped with a neighbour. */
function slips(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}
/** The word someone meant. Short words have to be right, long ones may have two slips. */
function meant(word: string, known: Set<string>) {
  if (known.has(word) || REAL.has(word) || word.length < 4) return word;
  let best = word;
  let least = word.length > 6 ? 3 : 2;
  for (const other of [...VOCAB, ...known]) {
    if (other.length < 4 && word.length > 4) continue;
    const n = slips(word, other);
    if (n < least) [best, least] = [other, n];
  }
  return best;
}

/** Where he takes someone who only asks for "the tour": the job, the two projects that won, and how to reach him. */
const GRAND = ["futurify", "uncle", "aortic-branch-detection", "contact"];

const NOT = /\b(how|why|when|who|whos|dont|didnt|isnt|arent|not|never|without|(write|make|create|build|code) (me|us))\b/;
/** Questions that only sound like a tour: what he's looking for, and what this site is made of. */
const ASKS =
  /\b(roles?|positions?|jobs?|work)\b.*\b(looking|open to|interested|seeking|play)\b|\b(looking for|open to|interested in|seeking|want)\b.*\b(roles?|positions?|jobs?|work)\b|\b(this|the|your) (site|website|portfolio)\b.*\b(built|made|stack|tech|run)\b|\b(built|made|build|make) (this|the|your) (site|website|portfolio)\b/;
const SHOW = /\b(show|guide|walk|take|run|see|explore|go)\b/;
const BUILT = /\bwhat (all |else )?(have |has |did |do )?(you|u|jeffrey) (built|build|made|make|created|shipped|ship)\b/;
const WORKED = /\bwhere (all )?(have |has |did )?(you|u|jeffrey) (work|worked)\b/;

/**
 * The pages someone wants to be taken through, or null if they're asking something else. It works out who the question is
 * about (projects, jobs, named ones, the whole site), how many, and which: a word that isn't part of the asking, like
 * "python" or "won", has to be on a page for that page to count. If it's on none, it's a real question, for the AI.
 */
export function tour(question: string, topics: Topic[], projects: Page[], jobs: Page[], seen: string[] = []): Stop[] | null {
  const pages = [...projects, ...jobs];
  const text = new Map(pages.map((page) => [page, new Set(split([page.name, page.oneLiner, page.description, page.result ?? "", ...page.stack].join(" ")))]));
  const known = new Set([...VOCAB, ...pages.flatMap((page) => [...text.get(page)!])]);
  let said = split(question).map((word) => meant(word, known)).join(" ");
  const raw = split(question).join(" ");
  if (!said || ASKS.test(raw) || NOT.test(said) || NOT.test(raw)) return null;

  said = said.replace(/\bwork (experience|history)\b/g, "experience").replace(BUILT, "projects").replace(WORKED, "jobs").replace(/\b(winners?|winning|wins)\b/g, "won");
  if (SHOW.test(said)) said = said.replace(/\b(your|ur|his|the) work$/, "jobs");

  // pages they named: by the whole name, or its first word if nothing else could be meant
  const named: { page: Page; at: number }[] = [];
  for (const page of pages) {
    const full = split(page.name);
    const alone = full[0].length > 3 && full[0] !== "hack" ? full[0] : null;
    for (const name of [full.join(" "), alone, full[0] === "fpga" ? "fpga" : null]) {
      const at = name ? ` ${said} `.indexOf(` ${name} `) : -1;
      if (at < 0) continue;
      named.push({ page, at });
      said = ` ${said} `.replace(` ${name} `, ` ${"_".repeat(name!.length)} `).trim();
      break;
    }
  }

  const words = said.split(" ").filter((word) => !word.startsWith("_"));
  const has = (group: Set<string>) => words.some((word) => group.has(word));
  const number = words.map((word) => (/^\d$/.test(word) ? Number(word) : FEW[word])).find((n) => n > 0);
  const rest = words.filter((word) => !/^\d$/.test(word) && !(word in FEW) && ![PICK, PROJECTS, JOBS, SITE, ONE, ALL, MORE, FILLER].some((group) => group.has(word)));

  let stops: Page[];
  if (named.length > 1) {
    if (rest.length) return null; // "compare uncle and sinatra"
    stops = named.sort((a, b) => a.at - b.at).map(({ page }) => page);
  } else {
    if (named.length) return null;
    const every = has(ALL);
    const more = has(MORE) && (seen.length > 0 || has(ONE) || SHOW.test(said));
    const wantsProjects = has(PROJECTS) || (words.includes("project") && (every || more || (number ?? 0) > 1 || words.includes("random")));
    const wantsJobs = has(JOBS) || (words.includes("job") && (every || more));
    const wantsSite = has(SITE);
    if (!wantsProjects && !wantsJobs && !wantsSite && !more) return null;
    const filters = rest.filter((word) => word !== "random");
    const pool = wantsJobs && !wantsProjects ? jobs : wantsJobs || (wantsSite && !wantsProjects && every) ? [...jobs, ...projects] : projects;
    stops = filters.length ? pool.filter((page) => filters.every((word) => text.get(page)!.has(word) || text.get(page)!.has(`${word}s`))) : pool;
    if (!stops.length) return null;
    if (filters.length && !wantsProjects && !wantsJobs) return null;
    if (more) {
      const fresh = stops.filter((page) => !seen.includes(page.slug));
      if (fresh.length) stops = fresh;
    }
    if (filters.length && words.some((word) => word.startsWith("experience"))) return null; // "your experience with python"
    if (wantsSite && !wantsProjects && !wantsJobs && !every && !more && !number && !filters.length) {
      const contact: Page = { slug: "contact", name: "contact", oneLiner: "", description: "", stack: [] };
      return go(GRAND.flatMap((slug) => [...pages, contact].find((page) => page.slug === slug) ?? []), topics);
    }
    const single = words.includes("project") && !number && !every;
    if (words.includes("random")) return go([stops[Math.floor(Math.random() * stops.length)]], topics);
    const few = number ?? (single ? 1 : undefined) ?? (has(PICK) ? 3 : undefined) ?? (wantsSite && !wantsProjects && !wantsJobs && !every && !more ? 3 : undefined);
    if (few && !(every && !/\d/.test(said))) stops = stops.slice(0, few);
  }
  return go(stops, topics);
}
function go(stops: Page[], topics: Topic[]): Stop[] {
  return stops.flatMap(({ slug, name }) => {
    const about = topics.filter((topic) => topic.link?.href === `#${slug}`);
    // the answer that knows the page by name, not the first one that happens to lead there
    const topic = (slug === "contact" && about.find((t) => t.ask)) || (about.find((t) => t.keys.some((key) => name.toLowerCase().startsWith(key))) ?? about[0]);
    return topic ? [{ name, topic }] : [];
  });
}

const ON = /^(next|skip|yes|yea|yeah|yep|yup|ok|okay|k|sure|continue|go|go on|go ahead|keep going|move on|carry on|more|another|and then|then what|whats next|next up|cool|nice)( it| one| project| job| please| pls)?$/;
const BACK = /^(back|go back|previous|last one|the last one|before)( one| project| job| please)?$/;
const RESUME = /^((ok |okay |so )?(next|continue|resume|keep going|carry on|go on|move on)( please| pls| one| project| stop)?|((lets |can we |please )?(go |get )?back to|resume|continue|finish|keep going with) (the|your|our) tour)$/;
/** After a side question only plain words count: "cool" is about the answer, "next" is about the tour. */
export const resumed = (question: string) => RESUME.test(split(question).join(" "));
/** Halfway through a tour: 1 for "next", -1 for "go back", 0 for anything else. */
export const onward = (question: string) => {
  const said = split(question).join(" ");
  return ON.test(said) ? 1 : BACK.test(said) ? -1 : 0;
};
