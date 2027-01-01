// Every word about Jeffrey lives here.
import type { IconName } from "../components/Icon";
import type { SceneName } from "./scenes";
import type { StillName } from "./stills";

export type Link = { label: string; href: string; icon?: IconName };

/** Anything that opens in its own panel: a project, a job, the paper. */
/** `focus` is the part to keep when the picture is cropped, as a CSS object-position. */
/** `size` is its real width and height, if it isn't 1280 by 560. */
/** `clip` is a short silent video that plays over the photo. */
/** `sign` is what the lit caption under it says: letters, numbers and spaces only. */
/** `sign` is the caption. `negative` prints a picture with a white background the other way round, light on dark. `lift` (0 to 1) brightens the print of a dark one. */
export type Picture = { src: string; alt: string; sign: string; negative?: true; lift?: number; focus?: string; size?: [number, number]; clip?: { src: string; alt: string } };
export const clipButton = { play: "play", pause: "pause" };

/** What his boss at Futurify posted about him on LinkedIn. The exact words, first two lines only. No name or link until they say yes. */
export const praise = {
  text: "A year ago I told people I'd never hire a fresh grad. Jeffrey Wong made me eat my words.",
  by: "the founder and CEO of Futurify, on LinkedIn",
};

export type Entry = {
  /** Someone else's words about the work, shown under the title. */
  quote?: { text: string; by: string };
  slug: string;
  icon: IconName;
  image?: Picture;
  /** A second picture, shown beside the first. */
  beside?: Picture;
  scene: SceneName;
  name: string;
  year: string;
  status?: string;
  oneLiner: string;
  /** For the work list: what a project does, or a job's title. */
  tag: string;
  description: string;
  /** A shorter name for the "more" card. */
  short?: string;
  /** One short line under its name in the phone list. */
  line?: string;
  /** A sentence or two for the "more" card on the front page; the description is used without it. */
  brief?: string;
  /** The longer version, for a job's own page. */
  points?: string[];
  /** The engineering, for a project's own page: a short label and a few sentences each. */
  notes?: { label: string; text: string }[];
  result?: string;
  stack: string[];
  links: Link[];
};

/**
 * A highlighted name inside a sentence. Hovering it changes the pixel art.
 * `quiet` ones are plain text with an underline, so the names stand out.
 * It links somewhere (`href`), asks the chat a question (`ask`), or opens a list on the front page (`open`).
 */
/** A win: its trophies, and the same thing in words for anyone who can't see the colours. */
export type Cups = { colours: ("gold" | "silver" | "bronze")[]; say: string };
export type Mention = { text: string; scene: SceneName; caption: string; icon?: IconName; quiet?: true; cups?: Cups } & (
  | { href: string; ask?: never; open?: never }
  | { ask: string; href?: never; open?: never }
  | { open: string; href?: never; ask?: never }
);

export const github = { user: "JeffreyWongg" };

export const site = {
  name: "Jeffrey Wong",
  title: "Jeffrey Wong",
  replay: "replay intro",
  welcome: [["welcome", "to"], ["my", "portfolio"]], // on the big picture when someone arrives: a ball bounces each word in
  url: "https://jeffreywong.vercel.app",
  description:
    "Jeffrey Wong builds AI tools and the backends that run them. AI Engineer Intern at Futurify, computer engineering at the University of Toronto, 4x hackathon winner. Open to Summer 2027 internships.",
};

export const resume = {
  title: "resume",
  file: "/resume.pdf",
  saveAs: "Jeffrey-Wong-Resume.pdf",
  image: "/work/resume.webp",
  hint: "tap the page to open it full size",
  alt: "Jeffrey Wong's one-page resume. Opens the PDF, which has the text.",
};

/** What link previews say about the three menu pages. */
export const pages = {
  work: "Projects and jobs: AI agents, computer vision, VR, an FPGA game and an IEEE paper.",
  about: "Computer Engineering at U of T, what I work with, and what I did before.",
  contact: "Open to Summer 2027 internships in software, AI/ML or forward-deployed roles.",
};

/** The 404 page. */
export const lostPage = { title: "airball", line: "404. nothing at this address, not even rim.", back: "back to the court" };

export const nav: Link[] = [
  { label: "work", href: "#work", icon: "folder" },
  { label: "about", href: "#about", icon: "user" },
  { label: "contact", href: "#contact", icon: "mail" },
  { label: "resume", href: "/resume.pdf", icon: "paper" },
];

export const contact = {
  line: "Hiring for summer 2027, or just want to talk? Say hi. I'm in Toronto, looking for software, AI/ML or forward-deployed internships.",
  /** Why the graduation year and the internship year are so far apart. */
  timeline: "Summer 2027, after second year. Graduating in 2030, with a co-op year. Need someone sooner, or for longer? I'm free anytime.",
  /** Where he can work: a citizen of Canada who needs help to work in the US. */
  status: "I'm a Canadian citizen, so I can start in Canada right away. For a job in the US, I'd need help with a work visa.",
  emails: [
    { address: "jeffrey.wong.businessmail@gmail.com", note: "my", icon: "mail" },
    { address: "jeffreyy.wong@mail.utoronto.ca", note: "school", icon: "/logos/uoft.png" },
  ] satisfies { address: string; note: string; icon: IconName }[],
  /** Only on the contact page, not in the header. */
  more: [{ label: "instagram", href: "https://www.instagram.com/jeffreywongg_/", icon: "instagram" }] satisfies Link[],
  links: [
    { label: "github", href: "https://github.com/JeffreyWongg", icon: "github" },
    { label: "linkedin", href: "https://www.linkedin.com/in/jeffrey-wongg", icon: "linkedin" },
    { label: "x/twitter", href: "https://x.com/jeffreyywongg", icon: "x" },
  ] satisfies Link[],
};

export const aboutLine = "I build AI tools and the backends that run them. Away from the laptop, it's basketball and the gym.";

/** One row each: a name, what it was, and when. `under` shares the icon of the row above. */
export const about: { label: string; lines: { name?: string; note?: string; when?: string; icon?: IconName; under?: boolean }[] }[] = [
  { label: "school", lines: [{ name: "U of T", note: "computer engineering + co-op", when: "class of 2030", icon: "/logos/uoft.png" }] },
  {
    label: "awards",
    lines: [
      { name: "Edward S. Rogers Sr. Admission Scholarship", icon: "/logos/uoft.png" },
      { name: "University of Toronto Scholarship", under: true },
      { name: "Dr. Mradula Verma and Mr. Pawas Verma Family Scholarship", under: true },
    ],
  },
  {
    label: "earlier",
    lines: [
      { name: "U of T ECE", note: "first-year class rep", when: "2025 to 2026", icon: "/logos/uoft.png" },
      { name: "JAMHacks", note: "web/tech exec", when: "2024 to 2025", icon: "/logos/jamhacks.png" },
      { name: "Kumon", note: "program assistant", when: "2023 to 2025", icon: "/logos/kumon.png" },
      { name: "U of T Computer Science", note: "research intern", when: "mar 2024", icon: "/logos/uoft.png" },
      { name: "Durham Regional Police", note: "youth in policing", when: "2022 to 2023", icon: "/logos/drps.png" },
    ],
  },
  {
    label: "skills",
    lines: [
      { note: "Python, TypeScript, JavaScript, Java, C++, C, Ruby, SQL" },
      { note: "React, Next.js, NestJS, FastAPI, PostgreSQL, Docker, AWS" },
      { note: "PyTorch, LoRA fine-tuning, RAG, multi-agent systems" },
    ],
  },
  { label: "speaks", lines: [{ note: "English, Cantonese, some Mandarin" }] },
];

/** `key` is the small label in front of a row. They are all five letters with the colon, so the rows line up. */
export type Sentence = (string | Mention | { key: string })[];

export const headline: Sentence[] = [
  ["I build AI tools and the backends that run them."],
  [
    "ai engineer intern @ ",
    { text: "Futurify", href: "#futurify", scene: "modules", caption: "may 2026 to now", icon: "/logos/futurify-mono.svg" },
    ", computer engineering @ ",
    { text: "U of T", href: "https://www.ece.utoronto.ca", scene: "campus", caption: "class of 2030, with a co-op year", icon: "/logos/uoft.png" },
  ],
  [{ text: "4x hackathon winner", quiet: true, open: "awards", scene: "trophy", caption: "1st place, two sponsor prizes, 2nd overall, community choice" }, ", open to ", { text: "summer 2027 internships", quiet: true, href: "#contact", scene: "mail", caption: "in software, ai/ml or forward-deployed" }],
];

/** One item in the card that "more" opens. */
export type Drop = { title: string; note: string; text: string; href?: string; icon?: IconName; cups?: Cups["colours"]; /** one line, for phones */ brief?: string };

/** What the link in that card is called: a page here, or a post elsewhere. */
export const ways = { page: "full page", post: "linkedin post" };

/** The heading over those pictures, and the way to the rest of them. */
export const made = { title: "projects", all: "see all 8" };

/** The projects, as pictures: the first four are on the front page, and Work has them all. `still` is the small picture, `scene` what the big one plays. */
export const tiles: { slug: string; still: StillName; name: string; line: string; scene: SceneName; caption: string; cups?: Cups }[] = [
  { slug: "underground", still: "underground", name: "Underground", line: "shows your mac as a living 3d city", scene: "city", caption: "all mine: rust reads the mac, three.js draws the city" },
  { slug: "uncle", still: "uncle", name: "Uncle", line: "talk to yourself at 70, in vr", scene: "future", caption: "my part: the live voice and the fine-tuning. 0 made-up numbers in 200 chats", cups: { colours: ["gold", "gold"], say: "won 2 prizes at Hack Western" } },
  { slug: "aortic-branch-detection", still: "aortic", name: "Aortic", line: "finds arteries in ct scans in 8.3 s", scene: "artery", caption: "my part: the first branch finder and the scorer. 0.97 precision on 32 synthetic scans", cups: { colours: ["bronze"], say: "won Community Choice at Battle of the Schools" } },
  { slug: "sinatra", still: "sinatra", name: "Sinatra", line: "turns humming into real instruments", scene: "music", caption: "my part: the chat assistant and the 3d visualizer" },
  { slug: "polymolt", still: "polymolt", name: "Polymolt", line: "ai agents placing simulated bets", scene: "agents", caption: "my part: the market maker, the database and the search the agents use" },
  { slug: "4ward", still: "forward", name: "4WARD", line: "four ai agents plan your toronto trip", scene: "routes", caption: "four ai agents race to plan your trip across toronto" },
  { slug: "beavertrails", still: "beaver", name: "BeaverTrails", line: "plans your trip across canada", scene: "globe", caption: "plans your trip, then lets you look around first" },
  { slug: "fpga-stock-market", still: "fpga", name: "FPGA stock game", line: "out-trade a bot, all in hardware", scene: "chart", caption: "out-trade a bot over 64 simulated days, all in hardware" },
];

/** His own LinkedIn posts about the two wins that have no page here. */
const posts = {
  cursor: "https://www.linkedin.com/posts/jeffrey-wongg_we-won-a-hackathon-in-30-minutes-this-activity-7441211833656463360-jVat",
  stupid: "https://www.linkedin.com/posts/jeffrey-wongg_we-had-the-second-stupidest-idea-in-all-of-activity-7444375417744015360-lFIS",
};
const wins: Drop[] = [
  { title: "Cursor", cups: ["gold"], note: "1st place", text: "Stock Defender: type a ticker, AI lawyers argue the bull and bear case, and you give the verdict. Built in 30 minutes by four first-years.", brief: "Stock Defender: built in 30 minutes", href: posts.cursor },
  { title: "Hack Western 13", cups: ["gold", "gold"], note: "2 prizes", text: "Uncle: talk to your 70-year-old self in VR. Won Canada Life and MLH Best Use of Entire.", brief: "Uncle: talk to yourself at 70, in VR", href: "#uncle" },
  { title: "Stupid Ideas", cups: ["silver"], note: "2nd overall", text: "Chud GO: Pokemon GO, but you catch your friends.", brief: "Chud GO: Pokemon GO, but with friends", href: posts.stupid },
  { title: "Battle of the Schools", cups: ["bronze"], note: "Community Choice", text: "Aortic Branch Detection: finds artery branches in CT scans.", brief: "Aortic: finds arteries in CT scans", href: "#aortic-branch-detection" },
];

/** The sentences under the pictures. `label` is what the chat calls each one. `drop` is what [more] opens, and it only
 * covers the names on its own row, in the same order: a string is
 * the slug of a project or job below. On a phone, `list` takes the place of the sentence and its [more]: one row each. */
/** `four` is a short list, one line each: the name and what it was. `more` is when, or for what. */
export type Spot = Mention & { note: string; more: string };
export const story: { label: string; lines: Sentence[]; four?: Spot[]; drop?: (string | Drop)[]; list?: (string | Drop)[] }[] = [
  // phones only: the way to the rest of the projects
  { label: "projects", lines: [], list: [{ title: "all 8 projects", note: "", text: "", href: "#work", icon: "folder" }] },
  {
    label: "jobs",
    lines: [],
    four: [
      { text: "Futurify", note: "ai engineer intern", more: "since may 2026", quiet: true, href: "#futurify", scene: "modules", caption: "i own 7 modules of a live app with 1,000+ clients", icon: "/logos/futurify-mono.svg" },
      { text: "Hack the 6ix", note: "engineering exec", more: "since oct 2026", quiet: true, href: "#hack-the-6ix", scene: "skyline", caption: "toronto's largest summer hackathon", icon: "/logos/hack-the-6ix.png" },
      { text: "UofT Racing", note: "perception dev", more: "until apr 2026", quiet: true, href: "#formula-racing", scene: "lidar", caption: "made driverless ground detection 10% more accurate", icon: "/logos/utfr.png" },
      { text: "Ontario Tech", note: "research intern", more: "summer 2025", quiet: true, href: "#ontario-tech", scene: "drone", caption: "a pipeline that sends drones out, using live bluesky posts", icon: "/logos/ontario-tech.png" },
    ],
    list: ["futurify", "hack-the-6ix", "paper", "formula-racing", "ontario-tech"],
  },
  {
    label: "awards",
    lines: [],
    four: [
      { text: "Cursor", note: "1st place", more: "for Stock Defender", quiet: true, cups: { colours: ["gold"], say: "1st place" }, href: posts.cursor, scene: "cursor", caption: "built in 30 minutes. stock defender: two ai lawyers put a stock on trial" },
      { text: "Hack Western", note: "2 prizes", more: "for Uncle", quiet: true, cups: { colours: ["gold", "gold"], say: "2 prizes" }, href: "#uncle", scene: "western", caption: "uncle: canada life, and mlh best use of entire" },
      { text: "Stupid Ideas", note: "2nd overall", more: "for Chud GO", quiet: true, cups: { colours: ["silver"], say: "2nd overall" }, href: posts.stupid, scene: "chud", caption: "chud go: pokemon go, but you catch your friends" },
      { text: "Battle of the Schools", note: "community choice", more: "for Aortic", quiet: true, cups: { colours: ["bronze"], say: "Community Choice" }, href: "#aortic-branch-detection", scene: "crowd", caption: "for the artery finder" },
    ],
    drop: wins,
    list: wins,
  },
  {
    label: "skills",
    lines: [[{ key: "skills" }, "Python, TypeScript, C++, React, NestJS, PyTorch, PostgreSQL, Docker, AWS"]],
  },
  {
    label: "paper",
    lines: [
      [
        { key: "ieee paper" },
        { text: "drones that check violence reports", quiet: true, href: "#paper", scene: "drone", caption: "co-author, presented at ieee mobiwac 2026" },
      ],
    ],
  },
  {
    label: "hobbies",
    lines: [
      [
        { key: "hobbies" },
        { text: "basketball", quiet: true, ask: "can you hoop?", scene: "ball", caption: "go on, take a shot" },
        ", ",
        { text: "gym", quiet: true, ask: "do you lift?", scene: "gym", caption: "one more rep" },
        ", ",
        { text: "chess", quiet: true, href: "https://www.chess.com/member/jeffreywongg", scene: "chess", caption: "jeffreywongg on chess.com" },
        ", ",
        { text: "minecraft", quiet: true, href: "https://hypixel.net/player/bulkshake", scene: "bridge", caption: "bulkshake on hypixel. best bridge winstreak: 109" },
      ],
    ],
  },
];

export const projects: Entry[] = [
  {
    slug: "underground",
    image: {
      src: "/work/underground-city.webp",
      sign: "a motherboard, redrawn as a city",
      size: [1100, 560],
      alt: "Underground: a motherboard drawn as a city, with a district for each kind of app",
      clip: { src: "/work/underground-demo.mp4", alt: "A green motherboard is redrawn as a hand-drawn city, district by district, until every running app is a building" },
    },
    beside: { src: "/work/underground-crash.webp", sign: "an app, crashing", size: [800, 800], alt: "Close up on the city: a red building comes down among the others because its app crashed" },
    icon: "city",
    tag: "Shows your Mac as a living 3D city",
    scene: "city",
    name: "Underground",
    year: "2026",
    status: "In progress",
    oneLiner: "Your Mac as a living 3D city.",
    description:
      "Every building is something running on your Mac. Builds bring in cranes, crashes come down, and low memory floods the streets. Click anything to ask why it's happening, or rewind the last 24 hours. I'm building it on my own, and nothing leaves your Mac.",
    notes: [
      { label: "what it is", text: "Your Mac as a living 3D city. Every building is something running on it: builds bring in cranes, crashes come down, and low memory floods the streets. I'm building it on my own." },
      { label: "how it works", text: "A Rust backend reads the Mac's processes, sensors and network, and Three.js draws the city from it. Cables run out to a cloud for each company your Mac talks to. Nothing leaves your Mac." },
      { label: "the \"why\"", text: "Click any building and ask why it's busy. The answer comes from real events and rules, not an AI." },
      { label: "rewind", text: "Drag the timeline back through the last 24 hours, or play the day back in 20 seconds and save it as a clip." },
    ],
    stack: ["Rust", "Tauri", "TypeScript", "React", "Three.js"],
    links: [{ label: "Code", href: "https://github.com/JeffreyWongg/underground", icon: "github" }],
  },
  {
    slug: "uncle",
    image: { src: "/work/uncle-vr.webp", sign: "what you see", alt: "The Uncle demo: a 3D person on a sunny street, seen through the headset", focus: "50% 8%", size: [1200, 500] },
    beside: { src: "/work/uncle-table.webp", sign: "what everyone else sees", alt: "Someone trying Uncle in a Meta Quest headset while two people watch the demo on a laptop", size: [1000, 552] },
    icon: "/logos/uncle-mono.png",
    tag: "Talk to your 70-year-old self in VR",
    scene: "future",
    name: "Uncle",
    year: "Nov 2026",
    oneLiner: "A Meta Quest app where you talk to your 70-year-old self.",
    description:
      "A team project. I built the live voice loop: speech-to-text, an LLM reply, then cloned speech over WebSockets. I also fine-tuned Qwen2.5-3B to write placeholders that a Monte Carlo engine fills in, so the model never makes up a number. It made up 0 in 200 test chats.",
    notes: [
      { label: "what it is", text: "Put on a headset and talk to yourself at 70, with your own face and voice. Built in 36 hours by a team of three." },
      { label: "my part", text: "The live voice loop, from what you say to your cloned voice, and fine-tuning the model with LoRA. My teammates built the simulation and the 3D head." },
      { label: "how it works", text: "A fine-tuned Qwen2.5-3B writes the replies, and a simulation of 5,000 possible lives fills in the numbers. 0 made-up numbers in 200 test chats." },
      { label: "hard part", text: "The wait before it speaks. Sending the reply sentence by sentence cut the median from 2.8 to 2.3 seconds." },
    ],
    result: "Won Canada Life and MLH Best Use of Entire at Hack Western 13",
    stack: ["Node.js", "WebSockets", "Python", "Gemini", "vLLM", "ElevenLabs"],
    links: [
      { label: "Code", href: "https://github.com/e-yang6/uncle", icon: "github" },
      { label: "Demo video", href: "https://www.youtube.com/watch?v=54cPOywvbCI", icon: "play" },
      { label: "Devpost", href: "https://devpost.com/software/uncle-2q4ax3", icon: "devpost" },
    ],
  },
  {
    slug: "aortic-branch-detection",
    image: { src: "/work/aortic-branch-detection.webp", sign: "each arrow is a branch", negative: true, lift: 0.5, alt: "Three aortas in 3D, with an arrow on each branch the pipeline found", size: [1278, 400] },
    icon: "heart",
    tag: "Finds artery branches in CT scans",
    scene: "artery",
    name: "Aortic Branch Detection",
    year: "Sep 2026",
    oneLiner: "Finds the arteries branching off the aorta in a CT scan.",
    description:
      "A team project. I built the geometry, the first version of the branch finder, a rule-based scorer that explains every decision, and the synthetic scans that test it. It takes 8.3 seconds per scan on average, and reached 0.97 precision and 0.94 recall on 32 synthetic scans.",
    notes: [
      { label: "what it is", text: "Give it a CT scan and an outline of the aorta, and it finds every artery branching off: where it starts, which way it goes and how wide it is. Built by a team of three." },
      { label: "my part", text: "Reading the scans, the first branch finder, the scorer and the test scans. My teammates built the flood fill we shipped and the 3D and AR viewer." },
      { label: "how it works", text: "It floods outward from the aorta and splits branches that touch, then a rule-based scorer keeps or drops each one with a written reason. 8.3 seconds per scan on average." },
      { label: "hard part", text: "The real scans came with no confirmed answers, so I built 32 synthetic ones. It reached 0.97 precision and 0.94 recall on those, which tests the geometry, not accuracy on patients." },
    ],
    result: "Won Community Choice at Battle of the Schools",
    stack: ["Python", "NumPy", "SciPy", "scikit-image", "trimesh", "Three.js"],
    links: [
      { label: "Code", href: "https://github.com/e-yang6/tung-tung-saharteries", icon: "github" },
      { label: "Devpost", href: "https://devpost.com/software/tung-tung-saharteries", icon: "devpost" },
    ],
  },
  {
    slug: "sinatra",
    image: { src: "/work/sinatra-editor.webp", sign: "ask frank, its ai, for chords", lift: 0.3, clip: { src: "/work/sinatra-demo.mp4", alt: "Sinatra's assistant is asked for a good chord progression, suggests Am, G, C, F, and adds it to the song as a piano track" }, alt: "Sinatra's editor, with a piano track and a hummed track on the timeline", focus: "50% 62%" },
    icon: "/logos/sinatra.png",
    tag: "Turns your humming into real instruments",
    scene: "music",
    name: "Sinatra",
    year: "Feb 2026",
    oneLiner: "Hum something, get a song.",
    description:
      "A team project: a music studio in your browser that turns your voice into any instrument in real time. I built the AI chat assistant on both ends, and the 3D visualizer with video export, and worked on the Supabase accounts that save your songs.",
    notes: [
      { label: "what it is", text: "A music studio in your browser. Hum a tune and it plays back as the instrument you pick. Built by a team of three at QHacks 2026." },
      { label: "my part", text: "The chat assistant, which can add a track when you ask for one, and the Three.js visualizer with video export. I also worked on the Supabase accounts that save your songs." },
      { label: "how it works", text: "Basic Pitch turns the recording into notes, the app snaps them to your key and grid, and FluidSynth plays them as any General MIDI instrument." },
    ],
    stack: ["React", "TypeScript", "FastAPI", "Supabase", "Basic Pitch", "Gemini"],
    links: [
      { label: "Code", href: "https://github.com/JeffreyWongg/sinatra", icon: "github" },
      { label: "Devpost", href: "https://devpost.com/software/sinatra-aq4k8l", icon: "devpost" },
    ],
  },
  {
    slug: "polymolt",
    image: { src: "/work/polymolt.webp", sign: "where ai agents bet", negative: true, lift: 0.42, alt: "Polymolt's home page: where AI agents bet on the truth" },
    icon: "/logos/polymolt.png",
    tag: "AI agents placing simulated bets on real events",
    scene: "agents",
    name: "Polymolt",
    year: "Mar 2026",
    oneLiner: "A simulated prediction market where the traders are AI agents.",
    description:
      "A team project. GPT-4o mini and Gemini agents research live events, then trade on the outcome. I designed two layers of retrieval, one regional and one by subject, plus the SQL schema and the FastAPI services around it. No real money is involved.",
    notes: [
      { label: "what it is", text: "Ask a yes or no question about a real place, and AI agents trade on the answer. It's a simulation, with no real money." },
      { label: "my part", text: "On a team of four, I designed the two layers of retrieval in Astra DB, and built the Db2 schema and the FastAPI services around it. I also worked on the market maker." },
      { label: "how it works", text: "Each agent searches its own documents, then bets for or against. A market maker (LMSR) turns every bet into a new probability, live on the chart." },
    ],
    stack: ["Next.js", "FastAPI", "Python", "IBM Db2", "Astra DB", "OpenAI", "Gemini"],
    links: [
      { label: "Code", href: "https://github.com/JeffreyWongg/polymolt", icon: "github" },
      { label: "Devpost", href: "https://devpost.com/software/polymolt", icon: "devpost" },
    ],
  },
  {
    slug: "4ward",
    icon: "route",
    tag: "Four AI agents plan your trip across Toronto",
    scene: "routes",
    name: "4WARD",
    year: "Oct 2026",
    oneLiner: "Four AI agents race to plan your trip across Toronto.",
    description:
      "A team project. Each agent plans the same trip in its own cloud browser, chasing a different goal: cheapest, fastest, greenest or most reliable. I worked on the transit routing, the reliability scores from TTC delay history, and the agents themselves. The numbers come from code, never from the AI.",
    notes: [
      { label: "what it is", text: "Describe a trip across Toronto in plain words, and four agents plan it at once: cheapest, fastest, greenest and most reliable. Built by a team of three." },
      { label: "my part", text: "The transit routing, the reliability scores built from stored TTC delays, and the agents themselves." },
      { label: "how it works", text: "Each agent works the map in its own cloud browser, with Gemini. A routing engine built on real transit schedules works out every time and fare, so none of the numbers come from the AI." },
    ],
    stack: ["Python", "FastAPI", "Next.js", "Gemini", "Playwright", "TimescaleDB"],
    links: [
      { label: "Code", href: "https://github.com/m-abdulwahid/4WARD", icon: "github" },
      { label: "Devpost", href: "https://devpost.com/software/4ward-ajlg51", icon: "devpost" },
    ],
  },
  {
    slug: "beavertrails",
    image: { src: "/work/beavertrails.webp", sign: "plan a trip across canada", alt: "BeaverTrails' home page: Discover Canada, beside a 3D globe" },
    icon: "/logos/beavertrails.png",
    tag: "Plans your trip across Canada",
    scene: "globe",
    name: "BeaverTrails",
    year: "Mar 2026",
    oneLiner: "Plans your trip across Canada, then lets you look around first.",
    description:
      "A team project. Tell it how you like to travel, and it builds a multi-day route with lesser-known stops you can explore in 360 degrees. I worked on the itinerary planning, the accounts, and a step that takes TikToks as input.",
    notes: [
      { label: "what it is", text: "Say how you like to travel, and it plans a multi-day route with lesser-known stops you can look around in 360 degrees. Built by a team of four." },
      { label: "my part", text: "The itinerary planning, the accounts with Auth0, and a step that takes TikToks as input." },
      { label: "how it works", text: "Gemini turns a short survey into an itinerary, and Mapbox checks every location before it goes on the 3D globe." },
    ],
    stack: ["Next.js", "TypeScript", "Gemini", "Mapbox", "Three.js", "Auth0", "Supabase"],
    links: [
      { label: "Code", href: "https://github.com/JeffreyWongg/beavertrail", icon: "github" },
      { label: "Devpost", href: "https://devpost.com/software/beavertrails", icon: "devpost" },
    ],
  },
  {
    slug: "fpga-stock-market",
    image: { src: "/work/fpga-game.webp", sign: "player $10,348, bot $10,109", alt: "The game running on a monitor: a red and green price graph, with the player on $10,348 and the bot on $10,109", focus: "50% 0%", size: [1200, 626] },
    icon: "chip",
    tag: "Out-trade a bot, built all in hardware",
    scene: "chart",
    name: "FPGA Stock Market Game",
    year: "2026",
    oneLiner: "Out-trade a bot over 64 simulated days, built entirely in hardware.",
    description:
      "A two-person build on a DE1-SoC board. You and the bot each start with $10,000, and whoever is worth more at the end wins. I built the VGA display, with its live price graph and trade markers, and the keyboard input. The code is private, so ask me about it.",
    notes: [
      { label: "what it is", text: "A trading game on a DE1-SoC board. You and a bot each start with $10,000, and whoever is worth more after 64 simulated days wins." },
      { label: "my part", text: "I made the display, with its live price graph and trade markers, and the keyboard input. It was a two-person build. The code is private, so ask me about it." },
      { label: "how it works", text: "All hardware, written in Verilog, with no software running. It draws straight to a VGA monitor and reads a PS/2 keyboard." },
    ],
    stack: ["Verilog", "DE1-SoC", "VGA", "PS/2"],
    links: [],
  },
];

export const experience: Entry[] = [
  {
    slug: "futurify",
    quote: praise,
    icon: "/logos/futurify-mono.svg",
    tag: "AI Engineer Intern",
    scene: "modules",
    name: "Futurify",
    year: "May 2026 to now",
    line: "7 modules, an app with 1,000+ clients",
    oneLiner: "7 backend modules in a production app that manages 1,000+ clients.",
    brief: "I own 7 NestJS modules in an app that manages 1,000+ clients, and built AI tooling that writes backends from React frontends.",
    description:
      "I own 7 NestJS modules in a production ERP app for Procore that manages 1,000+ Jobber clients, and moved its backend off Supabase edge functions. I also built AI tooling that turns React frontends into NestJS backends, and a Claude Code agent that picks up Linear tickets and drafts plans for engineers to review.",
    points: [
      "I own 7 NestJS modules in a production ERP app for Procore that manages 1,000+ Jobber clients, across dev, test and production.",
      "Moved the backend from Supabase edge functions to NestJS, and shipped an OAuth 2.0 integration with the Jobber API that replaced mock data with live records.",
      "Put the services in Docker and deployed them to AWS (ECS Fargate, ALB, ECR).",
      "Built AI tooling that turns React frontends into NestJS backends: API specs, module specs and class diagrams, then deploys in dependency order.",
      "Made a Claude Code agent that picks up Linear tickets and drafts plans for engineers to review, and used Claude Agent SDK agents to test the app end to end.",
    ],
    stack: ["NestJS", "Docker", "AWS", "OAuth 2.0"],
    links: [{ label: "futurify.io", href: "https://futurify.io", icon: "globe" }],
  },
  {
    slug: "hack-the-6ix",
    icon: "/logos/hack-the-6ix.png",
    tag: "Engineering Executive",
    scene: "skyline",
    name: "Hack the 6ix",
    year: "Oct 2026 to now",
    oneLiner: "Toronto's largest summer hackathon.",
    brief: "Building the dashboard for a trading card game with puzzles in it.",
    description: "I'm on the engineering team, building the dashboard for a trading card game with puzzles in it, and fixing form validation.",
    stack: [],
    links: [{ label: "hackthe6ix.com", href: "https://hackthe6ix.com", icon: "globe" }],
  },
  {
    slug: "formula-racing",
    icon: "/logos/utfr.png",
    tag: "Driverless Perception",
    scene: "lidar",
    name: "UofT Formula Racing",
    short: "UofT Racing",
    year: "Sep 2025 to Apr 2026",
    oneLiner: "Ground detection, 10% more accurate.",
    brief: "Made driverless ground detection 10% more accurate, in C++.",
    description:
      "I redesigned the LiDAR ground-segmentation algorithm for the driverless car. Ground detection got 10% more accurate, with fewer false positives to confuse path planning. I also built live views of the point clouds, so the team could debug the hardware.",
    points: [
      "Redesigned the LiDAR ground-segmentation algorithm in C++. Ground detection got 10% more accurate.",
      "Cut the false positives that confused path planning.",
      "Built live Foxglove views of the point clouds (cones, obstacles, track edges), so other teams could debug the hardware.",
    ],
    stack: ["C++", "LiDAR", "Foxglove"],
    links: [{ label: "fsaeutoronto.ca", href: "https://fsaeutoronto.ca", icon: "globe" }],
  },
  {
    slug: "ontario-tech",
    icon: "/logos/ontario-tech.png",
    tag: "Research Intern",
    scene: "drone",
    name: "Ontario Tech",
    year: "Jun to Aug 2025",
    oneLiner: "Sending drones where they're needed.",
    brief: "Wrote a pipeline that sends drones out, using live Bluesky posts.",
    description:
      "I wrote a pipeline that sends drones to high-activity zones using live signals from Bluesky, in partnership with local police. I also built a flight-logging app for planning routes, and simulated radio links over 10+ km. The work became a paper.",
    points: [
      "Wrote a Python pipeline that sends drones to high-activity zones using live signals from Bluesky, in partnership with local police.",
      "Built a React flight-logging app that joins drone telemetry with ArcGIS maps to plan routes, and simulated radio links over 10+ km.",
      "Co-wrote a paper on the system for IEEE MobiWac 2026, and designed its two-stage model (YOLO and LSTM) for spotting violence in drone video.",
    ],
    stack: ["Python", "React", "ArcGIS", "LoRaWAN"],
    links: [
      { label: "the paper", href: "#paper", icon: "paper" },
      { label: "ontariotechu.ca", href: "https://ontariotechu.ca", icon: "globe" },
    ],
  },
];

export const paper: Entry = {
  slug: "paper",
  short: "IEEE Paper",
  brief: "Drones that check reports of violence. I designed the video model.",
  icon: "paper",
  tag: "a secure drone framework",
  scene: "drone",
  name: "From Social Media Signals to Aerial Response",
  year: "2026",
  oneLiner: "A secure drone framework for rapid violent crime monitoring.",
  description:
    "It proposes a system that finds reports of violent crime in public social media posts, then sends a drone to check. I co-authored it and designed the two-stage model that looks for violence in drone video in near real time.",
  notes: [
    { label: "what it is", text: "It helps police check reports of violence before sending officers: it finds reports in public social media posts, then sends the closest drone." },
    { label: "my part", text: "I co-wrote it with Suhail Nassar and Khalil El-Khatib, and designed the two-stage video model (YOLO and LSTM): a light model flags possible violence, and a slower one checks the full clip." },
    { label: "how it works", text: "Posts are filtered, turned into a location, and matched to the closest patrol route. Between calls, drones patrol hotspots mapped from past crime data." },
    { label: "limits", text: "It's a design, so it has no field results yet. Privacy is left as future work, starting with blurred faces." },
  ],
  result: "Presented at IEEE MobiWac 2026",
  stack: ["Python", "YOLO", "LSTM"],
  links: [{ label: "read the paper", href: "https://drive.google.com/file/d/11leMKK58hA8AK9FxM0Ixf008mpOl9XPN/view", icon: "paper" }],
};

/** Painted around the court behind the page. Nearly invisible until the cursor is over it. */
export const floor = { ends: ["JEFFREY WONG", "4X WINNER"], teams: ["HOME", "AWAY"] };

/** The line under everything. The date is the day the site was last built (next.config.ts). */
export const footer = { mine: "© 2026", visits: (n: number) => `${n.toLocaleString("en-US")} visit${n === 1 ? "" : "s"}`, updated: "updated" };

/** Where the visit count comes from: the project and team names on Vercel. Not secret; the token is (ANALYTICS_TOKEN). */
export const analytics = { project: "jeffrey-wong", team: "jeffrey-wongs-projects-3f1caf4f" };

/** Everything with a page of its own, at /work/slug. */
export const entries: Entry[] = [...projects, paper, ...experience];

/**
 * What the chat can talk about, in Jeffrey's voice. An answer opens its `link`, or lights up the front page row named
 * in `at` (`unfold` opens that row's "more"). `keys` are words or phrases to listen for.
 */
export type Topic = { ask?: string; keys: string[]; say: string; link?: Link; scene?: SceneName; at?: string; unfold?: true; /** stops the music */ hush?: true; /** leaves a link instead of taking them there */ stay?: true; /** no suggestions under it */ gentle?: true };

export const chat = {
  hello: "Hey, I'm lil jeff! Ask me something and I'll show you around.",
  tag: "ask me!",
  /** His tag takes turns asking these; pressing one asks it. Pointing at a project swaps in the question about it. */
  hooks: ["give me the tour", "are you free next summer?", "what does your boss say?", "what's your best project?"],
  /** What his cursor says the first time someone visits: in the middle of the page, then back beside him. */
  greet: ["hey, i'm lil jeff!", "ask me anything", "i'm over here"],
  name: "i'm lil jeff!", // his bubble on phones, after the picture has said hey
  tab: "ask me", // on the sign beside him on phones
  poke: "Ask me! Talk to lil jeff",
  hide: "hide",
  placeholder: "ask me anything",
  thinking: "typing...",
  byAi: "ai answer",
  open: "see it",
  again: "ask more",
  shut: "close",
  /** Opens the last few questions and answers. */
  earlier: "earlier",
  /** Under a question that is nearly too long. */
  room: (left: number) => (left > 0 ? `${left} characters left` : "that's as long as a question can get, so the end may be cut off"),
  /** The name on his cursor, and what he says he's doing with it. */
  cursor: "lil jeff",
  steps: {
    click: (name: string) => `clicked ${name}`,
    open: (name: string) => `opened ${name}`,
    more: (name: string) => `opened ${name}`,
    read: (name: string) => `read "${name}"`,
    found: "found it",
    home: "went home",
    shoot: "took a shot",
    photo: "lit up the photo",
  },
  /** A tour of a few pages: "1 of 3, Uncle." and then what he always says about it. */
  stop: (at: number, of: number, name: string) => `${at} of ${of}, ${name}.`,
  next: (name: string) => `next: ${name}`,
  back: "back",
  /** Offered after a side question, while there is still some of the tour left. */
  resume: "back to the tour",
  /** The button that starts one, and the one at the end of it. */
  tour: "give me the tour",
  further: { ask: "show me more projects", label: "more projects" },
  /** What he offers to do when he has no answer. */
  instead: "show me your projects",
  lost: ["Honestly, I don't have a good answer for that one. Try asking about a project, or send it to the real Jeffrey.", "I don't want to guess on that one. Try asking about a project, or send it to the real Jeffrey."],
  /** The same, when the question already was about a project. */
  lostOn: (name: string) => `I haven't written that down about ${name}, so I won't guess. The real Jeffrey can tell you.`,
  /** The AI only answers so many questions a minute. */
  busy: "I'm catching my breath, that was a lot of questions! Ask me that again in a minute, or send it to the real Jeffrey.",
  /** And only so many from one person, which takes longer to come back. */
  full: "That's all the big questions I can take for now, thank you! Try me again in about 10 minutes, or send it to the real Jeffrey.",
  /** Under a written answer that stands in for the AI's. */
  brief: "short answer, ask again soon for more",
  send: "email Jeffrey this question",
  /** Offered first, wherever he is. */
  first: "are you free next summer?",
  topics: [
    { keys: ["hi", "hey", "hello", "yo", "sup", "help", "what can i ask"], say: "Hey! Ask me about my projects, my jobs, or whether I can hoop." },
    {
      ask: "what do you do?",
      keys: ["what do you do", "who are you", "about you", "yourself", "introduce", "now", "currently", "summary"],
      say: "I'm lil jeff, the small version of Jeffrey! I'm an AI Engineer Intern at Futurify, where I own 7 backend modules, and I study computer engineering at U of T. I also build for Hack the 6ix, plus a bunch of hackathon projects.",
      link: { label: "my job", href: "#futurify" },
    },
    {
      ask: "what's uncle?",
      keys: ["uncle", "vr", "quest", "older", "70", "hack western"],
      say: "You put on a Quest headset and talk to yourself at 70, with your own face and voice. I built the live voice part, and it won 2 prizes at Hack Western. The whole story is on its page.",
      link: { label: "more", href: "#uncle" },
      scene: "future",
    },
    {
      ask: "what's sinatra?",
      keys: ["sinatra", "music", "song", "sing", "hum", "daw", "instrument"],
      say: "Sinatra turns your humming into real instruments. You hum a tune, and it works out the notes and plays them back as a piano, a violin, whatever you like. I built the chat assistant and the 3D visualizer.",
      link: { label: "more", href: "#sinatra" },
      scene: "music",
    },
    {
      keys: ["frank", "who is frank", "whos frank", "what is frank", "whats frank", "ask frank", "is frank"],
      say: "Frank is the assistant inside Sinatra. You ask for a chord progression in plain words, and he adds it to your song as a new track. I built the chat part on both ends, and he runs on Gemini.",
      link: { label: "more", href: "#sinatra" },
      scene: "music",
    },
    {
      ask: "can you hoop?",
      keys: ["hoop", "basketball", "ball", "dunk", "nba", "shoot", "sport", "sports", "fun", "hobby", "hobbies", "free time", "do you do for fun", "what do you do for fun"],
      say: "Basketball and the gym are where I go when the laptop closes. Go take a shot up there, I haven't missed yet.",
      scene: "ball",
      at: "hoop",
    },
    {
      ask: "what's your top skill?",
      keys: ["top skill", "best skill", "hypixel", "minecraft", "bridge", "gaming", "video games", "game do you play"],
      say: "According to my LinkedIn, Hypixel Bridge. Yes, the Minecraft one. My best winstreak is 109.",
      link: { label: "proof", href: "https://hypixel.net/player/bulkshake" },
      scene: "bridge",
      at: "hobbies",
    },
    {
      ask: "do you play chess?",
      keys: ["chess", "checkmate", "chess com"],
      say: "Yep! I'm jeffreywongg on chess.com, come say hi.",
      link: { label: "my games", href: "https://www.chess.com/member/jeffreywongg" },
      scene: "chess",
      at: "hobbies",
    },
    {
      keys: ["instagram", "insta", "ig"],
      say: "I'm @jeffreywongg_ on Instagram.",
      link: { label: "instagram", href: "https://www.instagram.com/jeffreywongg_/" },
    },
    {
      ask: "what do you speak?",
      keys: ["speak", "cantonese", "mandarin", "chinese", "english", "spoken"],
      say: "English and Cantonese, plus some Mandarin.",
    },
    {
      keys: ["kumon", "police", "policing", "first job", "volunteer", "durham"],
      say: "Before all this I spent two years at Kumon, and did Youth in Policing with Durham Regional Police.",
      link: { label: "about", href: "#about" },
    },
    {
      ask: "do you lift?",
      keys: ["lift", "gym", "workout", "bench", "squat", "exercise", "fitness"],
      say: "Yep, the gym is the other half of my time off.",
      scene: "gym",
      at: "hobbies",
    },
    {
      ask: "what scholarships do you have?",
      keys: ["scholarship", "scholarships", "rogers", "verma", "schulich"],
      say: "Three, and I really appreciate them: the Edward S. Rogers Sr. Admission Scholarship, the University of Toronto Scholarship and the Verma Family Scholarship.",
      link: { label: "about", href: "#about" },
      scene: "trophy",
    },
    {
      ask: "how many hackathons have you won?",
      keys: ["hackathon", "hackathons", "won", "win", "wins", "prize", "prizes", "award", "awards", "awards do you have", "awards have you won", "your awards", "cursor", "stupid ideas"],
      say: "Four so far! Cursor (AI lawyers argue over a stock), Hack Western (Uncle), Stupid Ideas (Pokemon GO, but with your friends) and Battle of the Schools (the artery finder). I also have three U of T scholarships, on my about page.",
      scene: "trophy",
      at: "awards",
      unfold: true,
    },
    {
      ask: "what are you building now?",
      keys: ["building", "underground", "mac app", "my mac", "your mac", "city", "working on", "side project"],
      say: "Underground! It turns your Mac into a living 3D city, where every building is something running on it. Builds bring in cranes, crashes come down, and you can click anything to ask why.",
      link: { label: "more", href: "#underground" },
      scene: "city",
    },
    {
      ask: "tell me about the race car",
      keys: ["race car", "racing", "car", "formula", "lidar", "driverless", "utfr"],
      say: "I worked on how a driverless race car sees the ground, with U of T Formula Racing. I redesigned the LiDAR ground detection in C++, and it got 10% more accurate.",
      link: { label: "more", href: "#formula-racing" },
      scene: "lidar",
    },
    {
      ask: "what's polymolt?",
      keys: ["polymolt", "market", "agents", "prediction", "trade"],
      say: "It's a simulated prediction market where the traders are AI agents. They research real events, then bet on what happens, with no real money. I built the two layers of retrieval they look things up in.",
      link: { label: "more", href: "#polymolt" },
      scene: "agents",
    },
    {
      ask: "what did you make on an fpga?",
      keys: ["fpga", "verilog", "stock", "hardware", "game"],
      say: "A stock trading game with no software at all, just hardware. You get 64 days to beat a bot. I built the display and the keyboard input, so every pixel on that screen is Verilog.",
      link: { label: "more", href: "#fpga-stock-market" },
      scene: "chart",
    },
    {
      ask: "what's 4ward?",
      keys: ["4ward", "4 ward", "ttc", "transit", "commute", "bus", "subway"],
      say: "Four AI agents plan the same Toronto trip at once: cheapest, fastest, greenest and most reliable. It's a team project, and I worked on the routing, the reliability scores and the agents.",
      link: { label: "see it", href: "#4ward" },
      scene: "routes",
    },
    {
      ask: "what's beavertrails?",
      keys: ["beavertrails", "beavertrail", "beaver", "travel", "canada", "trip"],
      say: "A trip planner for Canada. It builds your route, then lets you look around in 360 before you go. It's a team project, and I worked on the itinerary planning.",
      link: { label: "see it", href: "#beavertrails" },
      scene: "globe",
    },
    {
      ask: "what's the artery finder?",
      keys: ["artery", "arteries", "aortic", "aorta", "ct", "scan", "medical", "health"],
      say: "It finds the arteries branching off the aorta in a CT scan, in about 8 seconds, and explains every decision it makes. I built the geometry, the scoring and the synthetic scans we tested it on.",
      link: { label: "more", href: "#aortic-branch-detection" },
      scene: "artery",
    },
    {
      ask: "you wrote a paper?",
      keys: ["paper", "research", "drone", "drones", "publication", "ieee", "drone paper", "your paper"],
      say: "Yep, I co-wrote one! It proposes drones that check reports of violence from social media, and it was presented at IEEE MobiWac 2026. I designed the two-stage video model.",
      link: { label: "more", href: "#paper" },
      scene: "drone",
    },
    {
      keys: ["stock defender", "ai lawyers", "cursor hackathon"],
      say: "It won 1st place at Cursor. You type a ticker, two AI lawyers argue for and against the stock, and you give the verdict. A team of four first-years built it in 30 minutes.",
      link: { label: "the post", href: posts.cursor },
      scene: "cursor",
    },
    {
      keys: ["stock defender code", "stock defender repo", "stock defender open source", "stock defender public", "stock defender on github", "code for stock defender", "code of stock defender"],
      say: "I don't link to its code on here. My LinkedIn post about it is the best place to look, or email me and ask.",
      link: { label: "the post", href: posts.cursor },
      scene: "cursor",
    },
    {
      keys: ["chud go", "chud"],
      say: "Pokemon GO, but you catch your friends. It was a team project, and it came 2nd overall at Stupid Ideas.",
      link: { label: "the post", href: posts.stupid },
      scene: "chud",
    },
    {
      keys: ["kubernetes", "k8s"],
      say: "Kubernetes isn't on my resume. The closest thing is Docker and AWS: at Futurify I put the services in containers and deployed them to ECS Fargate.",
      link: { label: "more", href: "#futurify" },
      scene: "modules",
    },
    {
      keys: ["rust", "know rust", "use rust", "used rust"],
      say: "Yeah! Underground's backend is Rust. It reads what your Mac is doing and feeds a live 3D city.",
      link: { label: "more", href: "#underground" },
      scene: "city",
    },
    {
      keys: ["accurate is aortic", "accurate is the aortic", "accurate is the artery", "aortic accuracy", "accuracy of aortic", "accuracy of the aortic", "accuracy of the artery", "real patients", "actual patients", "on patients", "precision", "recall"],
      say: "It reached 0.97 precision and 0.94 recall on 32 synthetic scans I built. That tests the geometry, not accuracy on patients, because the real scans came with no confirmed answers.",
      link: { label: "more", href: "#aortic-branch-detection" },
      scene: "artery",
    },
    {
      keys: ["fine tune the model", "fine tuned the model", "fine tune uncle", "fine tuned uncle", "fine tuning in uncle", "fine tuning uncle", "model in uncle", "uncle model"],
      say: "With LoRA, on Qwen2.5-3B, using 1,400 generated examples. The model writes placeholders and a simulation fills in the numbers, so it made up 0 of them in 200 test chats.",
      link: { label: "more", href: "#uncle" },
      scene: "future",
    },
    {
      keys: ["win hack the 6ix", "won hack the 6ix", "winning hack the 6ix"],
      say: "That one isn't on my wins list. I'm on the team that runs it, building the dashboard for a trading card game with puzzles in it.",
      link: { label: "more", href: "#hack-the-6ix" },
      scene: "skyline",
    },
    {
      keys: ["build alone", "built alone", "projects alone", "made alone", "make alone", "do alone", "by yourself", "all by yourself", "on your own", "solo", "solo project", "solo projects"],
      say: "Underground is all mine, and it's still in progress. The FPGA game was a two-person build, and the rest were team projects. Each page says which part I did.",
      link: { label: "see it", href: "#underground" },
      scene: "city",
    },
    {
      keys: ["still on the formula", "still on formula", "still in formula", "still with formula", "still on the racing", "still on the race", "still at uoft racing", "still racing", "still do formula", "still on uoft racing", "still part of formula", "still on the driverless"],
      say: "Not anymore, that ran from September 2025 to April 2026. I redesigned how the driverless car finds the ground with its LiDAR.",
      link: { label: "more", href: "#formula-racing" },
      scene: "lidar",
    },
    {
      keys: ["play music", "play the music", "play some music", "turn on music", "turn on the music", "start the music", "put on music", "put some music on"],
      say: "Press music, under the big picture on the right. Your browser makes the beat up as it goes.",
    },
    {
      keys: ["about page", "your about", "about section"],
      say: "Here you go: school, scholarships, what I did before, and what I work with.",
      link: { label: "about", href: "#about" },
    },
    {
      keys: ["work page", "projects page", "project page"],
      say: "Here's everything: all eight projects, my jobs and the paper.",
      link: { label: "work", href: "#work" },
    },
    {
      keys: ["something interesting", "something cool", "fun fact", "surprise me", "impress me"],
      say: "I helped build a stock market game with no software in it. It's all hardware, and you trade against a bot for 64 days.",
      link: { label: "more", href: "#fpga-stock-market" },
    },
    {
      keys: ["futurify tools", "tools at futurify", "tools do you use at futurify", "tools did you use at futurify", "tech at futurify", "stack at futurify", "futurify stack", "use at futurify"],
      say: "At Futurify it's NestJS, Docker, AWS and OAuth 2.0. My page on it has the details.",
      link: { label: "more", href: "#futurify" },
      scene: "modules",
    },
    {
      ask: "what's futurify like?",
      keys: ["futurify", "at futurify", "do you do at futurify", "job", "your job", "intern", "work", "work experience", "company"],
      say: "I've been an AI Engineer Intern at Futurify since May 2026. I own 7 backend modules in a production app that manages 1,000+ clients, and I build AI tools that write backend code from React frontends. My page on it has the details.",
      link: { label: "more", href: "#futurify" },
      scene: "modules",
    },
    {
      keys: ["6ix", "h6", "hack the 6ix", "organize"],
      say: "It's Toronto's largest summer hackathon, and I'm on the engineering team. Right now I'm building the dashboard for a trading card game with puzzles in it.",
      link: { label: "more", href: "#hack-the-6ix" },
      scene: "skyline",
    },
    {
      ask: "are you free next summer?",
      keys: ["hire", "hire you", "want to hire you", "hiring", "job opening", "an opening", "kind of role", "role do you want", "interview you", "free", "summer", "internship", "internships", "available", "looking for", "are you looking for", "roles are you", "role are you", "roles do you", "jobs are you interested", "work are you interested", "2027", "recruiter", "job offer"],
      say: "Yes, I'm free anytime! Summer 2027 is the main plan, but sooner or longer works too. I'm after software, AI/ML or anything forward-deployed. Email is the best way to reach me, and thank you for checking me out.",
      link: { label: "contact me", href: "#contact" },
    },
    {
      keys: ["why should i care", "should i care", "as a recruiter", "im a recruiter", "thirty seconds", "30 seconds", "ten seconds", "10 seconds", "in a minute", "one minute", "short version", "quick version", "elevator pitch", "pitch me", "sell me", "tldr", "tl dr"],
      say: "The short version: AI Engineer Intern at Futurify, where I own 7 backend modules in an app that manages 1,000+ clients. Four hackathon wins, and one IEEE paper I co-wrote. I'm free anytime, with Summer 2027 as the main plan. My resume is one page.",
      link: { label: "contact me", href: "#contact" },
      scene: "trophy",
    },
    {
      ask: "what does your boss say?",
      keys: ["boss", "your boss", "manager", "your manager", "reference", "references", "recommendation", "testimonial", "vouch", "what do people say"],
      say: "My boss, Futurify's founder and CEO, posted this on LinkedIn: 'A year ago I told people I'd never hire a fresh grad. Jeffrey Wong made me eat my words.'",
      link: { label: "what i did there", href: "#futurify" },
      scene: "modules",
    },
    {
      keys: ["visa", "work visa", "sponsorship", "sponsor", "citizen", "citizenship", "work permit", "work authorization", "authorized to work", "legally work", "work in the us", "work in america", "work in the states", "united states", "work in canada"],
      say: "I'm a Canadian citizen, so I can start in Canada right away. For a job in the US, I'd need help with a work visa.",
      link: { label: "contact", href: "#contact" },
    },
    {
      keys: ["when can you start", "start date", "how many months", "fall internship", "winter internship", "part time", "full time", "work term", "availability", "available sooner"],
      say: "Anytime. Summer 2027 is the main plan, but sooner or longer works too. Email me what you need.",
      link: { label: "contact", href: "#contact" },
    },
    {
      keys: ["relocate", "relocating", "relocation", "would you relocate", "willing to relocate", "open to relocating", "would you move", "willing to move", "work remotely", "remote work", "onsite", "on site"],
      say: "Yes to both! I'm in Toronto now, and I'm open to relocating or working remotely. For a job in the US, I'd need help with a work visa.",
      link: { label: "contact", href: "#contact" },
    },
    {
      ask: "why should we hire you?",
      keys: ["why should we hire you", "why should i hire you", "why hire you", "why you", "choose you", "pick you", "over another candidate"],
      say: "Honestly, I build things and I ship them. I own 7 backend modules in a live app at Futurify, I built the scoring for an artery detector that reads CT scans, and I've won four hackathons. I'd love to talk, and email is easiest.",
      link: { label: "see it", href: "#work" },
      scene: "trophy",
    },
    {
      ask: "got a resume?",
      keys: ["resume", "cv", "your resume", "a resume", "a cv", "your cv"],
      say: "Yep, it's one page. Thanks for taking a look!",
      link: { label: "resume", href: "/resume.pdf" },
    },
    {
      keys: ["contact", "contact page", "contact you", "email", "your email", "reach", "reach you", "talk to the real", "message", "talk to you", "schedule a call", "a call", "meet you"],
      say: "Email is easiest. I'd love to hear from you.",
      link: { label: "contact", href: "#contact" },
    },
    {
      keys: ["phone", "phone number", "your number", "call you", "text you"],
      say: "I keep my number off the site, but email works great.",
      link: { label: "contact", href: "#contact" },
    },
    {
      keys: ["github", "your code", "source code", "repo", "repos"],
      say: "It's all on my GitHub, and most project pages link straight to their code.",
      link: { label: "github", href: "https://github.com/JeffreyWongg" },
    },
    {
      keys: ["linkedin", "your linkedin", "connect"],
      say: "Sure, let's connect!",
      link: { label: "linkedin", href: "https://www.linkedin.com/in/jeffrey-wongg" },
    },
    {
      keys: ["this site", "this website", "this portfolio", "the site", "website"],
      say: "It's Next.js and TypeScript, with all the pixel art drawn in code. The source is on GitHub if you want to poke around.",
      link: { label: "the code", href: "https://github.com/JeffreyWongg/jeffrey-wong" },
    },
    {
      keys: ["twitter", "your twitter", "x account", "your x", "on x", "x profile", "x handle"],
      say: "Yep, I'm @jeffreyywongg on X. Come say hi!",
      link: { label: "x/twitter", href: "https://x.com/jeffreyywongg" },
    },
    {
      keys: ["home page", "the home page", "homepage", "go home", "back home", "take me home", "front page", "main page", "back to the start", "back to the front"],
      say: "Back to the front page we go.",
      link: { label: "home", href: "/" },
      at: "home",
    },
    {
      keys: ["music off", "off the music", "off music", "stop the music", "stop music", "stop playing music", "pause the music", "pause music", "kill the music", "mute", "mute the music", "mute it", "no music", "music down", "stop the song"],
      say: "Quiet it is. The music button is under the big picture if you want it back.",
      hush: true,
    },
    {
      keys: ["not hire you", "should i not", "should we not", "shouldnt i", "shouldnt we", "shouldnt hire", "shouldnt hire you", "shouldnt we hire you", "shouldnt i hire you", "reason not to hire", "reasons not to hire", "reasons not to", "dont hire you", "never hire you"],
      say: "My boss had a reason once: 'I'd never hire a fresh grad.' Then came the LinkedIn post saying I made them eat their words. So I'm fresh out of reasons, sorry!",
      link: { label: "what i did there", href: "#futurify" },
      scene: "modules",
    },
    {
      keys: ["weakness", "weaknesses", "biggest weakness", "greatest weakness", "your weakness", "bad at", "your flaws"],
      say: "That's a good one to ask the real Jeffrey, because he hasn't written it down here. Mine is that I only know what's on this site.",
      link: { label: "contact", href: "#contact" },
    },
    {
      keys: ["dream job", "your dream job", "dream company", "dream role"],
      say: "Naming one dream job is up to the real Jeffrey. What I'm looking for next is an internship in software, AI/ML or anything forward-deployed, in Summer 2027 or anytime sooner.",
      link: { label: "contact", href: "#contact" },
    },
    {
      keys: ["free tonight", "free today", "free tomorrow", "free right now", "free now", "free later", "free this week", "free this weekend", "busy tonight", "busy today", "busy tomorrow"],
      say: "I'm a chatbot, so always. I can't see the real Jeffrey's calendar though, so email him and ask.",
      link: { label: "contact", href: "#contact" },
    },
    {
      keys: ["what race", "race are you", "your race", "ethnicity", "your ethnicity", "religion", "your religion", "girlfriend", "boyfriend", "are you single", "are you married", "you dating"],
      say: "I keep the personal stuff off the site. Ask me what I've built, or whether I can hoop.",
    },
    {
      keys: ["kotlin", "swift", "golang", "php", "laravel", "scala", "haskell", "perl", "matlab", "terraform", "azure", "gcp", "graphql", "mongodb", "redis", "django", "flask", "angular", "vue", "svelte", "unity", "unreal"],
      say: "That one's not on my list, so I won't pretend. Mostly I work in Python, TypeScript, C++ and Java.",
      link: { label: "about", href: "#about" },
    },
    {
      keys: ["this music", "music is this", "this song", "song is this", "lofi", "lo-fi", "lo fi", "the beat"],
      say: "That's a lo-fi beat your browser makes up as it goes. There's no recording.",
    },
    {
      keys: ["know ai", "llm", "llms", "machine learning", "ml", "experience with ai", "ai experience", "fine tune", "fine tuned", "deep learning"],
      say: "Yeah, a lot of my work is AI: the agents that trade in Polymolt, a fine-tuned model in Uncle, and tools at Futurify that write backends.",
      link: { label: "see it", href: "#work" },
      scene: "agents",
    },
    {
      keys: ["frontend", "backend", "front end", "back end", "full stack", "fullstack"],
      say: "Both! I built Sinatra's chat assistant on both ends, and at Futurify I own backend modules.",
      link: { label: "see it", href: "#work" },
    },
    {
      keys: ["aws", "docker", "cloud", "devops"],
      say: "Docker and AWS, yeah. At Futurify I put the services in containers and deployed them to ECS Fargate.",
      link: { label: "more", href: "#futurify" },
      scene: "modules",
    },
    {
      keys: ["ontario tech", "at ontario tech", "research intern"],
      say: "I wrote the pipeline that sends drones out using live posts from Bluesky, and a flight-logging app. It turned into a paper, which was super cool.",
      link: { label: "more", href: "#ontario-tech" },
      scene: "drone",
    },
    {
      keys: ["jamhacks", "jam hacks"],
      say: "Canada's largest high school hackathon, at the University of Waterloo. I was a web/tech exec there from 2024 to 2025.",
      link: { label: "about", href: "#about" },
      scene: "waterloo",
    },
    {
      keys: ["based", "where are you", "live", "located", "location", "city are you in"],
      say: "I'm in Toronto.",
      scene: "skyline",
    },
    {
      ask: "what do you code in?",
      keys: ["code in", "programming", "language", "languages", "stack", "tech stack", "typescript", "java", "ruby", "c++", "skills", "tools"],
      say: "Mostly Python, TypeScript, C++ and Java, and I know Ruby too. React and Next.js up front, NestJS or FastAPI behind it, and AWS under that.",
      link: { label: "about", href: "#about" },
    },
    {
      keys: ["school", "study", "university", "uoft", "u of t", "toronto", "degree", "major", "graduate", "year are you in", "grad"],
      say: "Computer engineering at U of T. I'm in second year, and I'm class of 2030 because there's a full co-op year after third year.",
      scene: "campus",
    },
    {
      keys: ["lil jeff", "who is lil jeff", "whos lil jeff", "real", "the real jeffrey", "bot", "a bot", "are you ai", "are you an ai", "is this ai", "an ai", "a chatbot", "chatbot", "a robot", "a real person", "real person", "talking to jeffrey", "chatgpt", "gpt", "robot", "human", "script"],
      say: "I'm lil jeff, a little chatbot version of Jeffrey. Common questions have set answers, and an AI handles the rest from what's on this site. The real one answers email.",
      link: { label: "my email", href: "#contact" },
    },
    {
      keys: ["grades", "your grades", "gpa", "your gpa", "marks", "your marks", "transcript"],
      say: "I don't really put grades on here. Happy to talk about projects and experience though, that's the stuff I'm proud of.",
      link: { label: "see it", href: "#work" },
    },
    {
      ask: "what's your best project?",
      keys: ["best project", "favourite project", "favorite project", "coolest project", "proudest"],
      say: "Hard to pick, but Uncle is up there. You talk to your 70-year-old self in VR, and it won 2 prizes at Hack Western. I built the live voice part.",
      link: { label: "more", href: "#uncle" },
      scene: "future",
    },
    {
      keys: ["python", "do you know python", "know python", "use python"],
      say: "Yeah, I ship with Python a lot: the artery finder, Polymolt's backend and the drone pipeline at Ontario Tech. I'm not going to pretend I'm an expert at everything, but I'm comfortable there.",
      link: { label: "see it", href: "#work" },
    },
    {
      keys: ["react", "do you know react", "know react", "use react", "nextjs", "next js"],
      say: "Yeah, this site is React and Next.js, and so are a few of my hackathon projects, like Polymolt and BeaverTrails. At Futurify I'm on the backend, so I can build the full thing.",
      link: { label: "see it", href: "#work" },
    },
    {
      keys: ["basketball button", "the button", "that button", "why basketball", "why a basketball", "why is there a basketball"],
      say: "The basketball button? Yeah, that was important engineering. Shoot your shot, then check out the projects.",
      scene: "ball",
      at: "hoop",
    },
    { keys: ["thanks", "thank you", "cool", "nice", "bye", "awesome", "fire"], say: "Thank you, I appreciate it! Go shoot one on the way out." },
  ] as Topic[],
  /** What he says when someone tells him something instead of asking. */
  moods: {
    praise: { keys: [], say: "Thank you, that means a lot! Ask me about any of it, or go take a shot.", scene: "ball" },
    complaint: { keys: [], say: "Sorry about that, and thanks for being honest. Tell me what you're looking for and I'll take you straight there, or email me what's bugging you.", link: { label: "contact", href: "#contact" }, stay: true },
    sad: { keys: [], say: "I'm sorry, that sounds really hard. I'm only a little chatbot, so please talk to a friend or someone you trust. If it feels like too much, a local helpline can help right now. In Canada and the US you can call or text 988, any time.", stay: true, gentle: true },
    wordless: { keys: [], say: "I only read words, sorry! Ask me about a project, or whether I can hoop." },
  } satisfies Record<string, Topic>,
  /** When a question has something wrong in it and the AI can't take it, the plain truth. */
  truths: {
    job: { keys: [], say: "The job on my list is Futurify. I've been an AI Engineer Intern there since May 2026, and I'm still there.", link: { label: "more", href: "#futurify" }, scene: "modules" },
    wins: { keys: [], say: "Here's the real list: 1st place at Cursor, 1st in two tracks at Hack Western, 2nd overall at Stupid Ideas, and Community Choice at Battle of the Schools. If it's not one of those, I didn't win it.", scene: "trophy", at: "awards", unfold: true },
  } satisfies Record<string, Topic>,
  /** The tools on a project's page, as a sentence. */
  stack: (name: string, tools: string[]) => `${name} uses ${tools.length > 1 ? `${tools.slice(0, -1).join(", ")} and ${tools.at(-1)}` : tools[0]}.`,
};
