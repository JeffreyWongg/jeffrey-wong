import type { Topic } from "./content";

export type Stop = { name: string; topic: Topic };
type Page = { slug: string; name: string };

const list = (s: string) => s.split(" ");
const PROJECTS = list("project projects things stuff apps builds");
const JOBS = list("job jobs role roles experience experiences internships");
const MANY = list("projects apps builds jobs roles experience experiences internships");
const ROUND = list("tour around");
const VERBS = list("give show guide walk take bring lead run pick choose list see tour tell");
const COUNTS: Record<string, number> = { two: 2, couple: 2, three: 3, few: 3, some: 3, several: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, all: 99, every: 99, everything: 99 };
const FILLER = list("a an the me my i id us you your youve jeffrey jeffreys of to and or then through thru about on in at by for with them these those each one it please pls can could would will want like let lets hey hi yo ok okay so just now quick best top favorite favourite coolest cool good great interesting main different made built worked have his site portfolio");
const KNOWN = [...PROJECTS, ...JOBS, ...ROUND, ...VERBS, ...Object.keys(COUNTS), ...FILLER];

/** One slip apart: a letter added, missing, wrong or swapped with its neighbour. */
function near(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y || x === y.slice(1) || x.slice(1) === y.slice(1) || (x.length > 1 && x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
/** The word someone meant. Short words have to be right, or nearly anything would pass. */
const meant = (word: string) => (KNOWN.includes(word) ? word : word.length > 2 ? KNOWN.find((known) => known.length > 1 && near(word, known)) : undefined);

/**
 * The stops for "give me 3 projects and guide me through them", typos and all. He only takes it as a tour when he
 * understands every word, so "projects that use rust" or "3 projects you regret" still go to the AI.
 */
export function tour(question: string, topics: Topic[], projects: Page[], experience: Page[]): Stop[] | null {
  const words = question.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ");
  const said = words.map((word) => (/^\d$/.test(word) ? word : meant(word)));
  if (said.some((word) => !word)) return null;
  const has = (group: string[]) => said.some((word) => group.includes(word!));
  const count = said.map((word) => COUNTS[word!] ?? Number(word)).find((n) => n > 0);
  const jobs = has(JOBS);
  const wanted = jobs || has(PROJECTS);
  // "your best project" is one project, and "tell me about your job" is one job
  if (!has(VERBS) && !(count && wanted)) return null;
  if (!has(ROUND) && !(wanted && (count ? count > 1 : said.some((word) => MANY.includes(word!))))) return null;
  return (jobs ? experience : projects)
    .slice(0, count ?? 3)
    .flatMap(({ slug, name }) => topics.filter((topic) => topic.link?.href === `#${slug}`).slice(0, 1).map((topic) => ({ name, topic })));
}

/** "next", said in the middle of a tour. */
export const onward = (question: string) => /^(next|yes|yeah|yep|ok|okay|sure|continue|go on|keep going|more|another)( one| please)?[.!]*$/i.test(question.trim());
