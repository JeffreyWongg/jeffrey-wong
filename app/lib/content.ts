// Every word about Jeffrey lives here.
import type { IconName } from "../components/Icon";
import type { SceneName } from "./scenes";

export type Link = { label: string; href: string; icon?: IconName };

/** Anything that opens in its own panel: a project, a job, the paper. */
/** `focus` is the part to keep when the picture is cropped, as a CSS object-position. */
type Picture = { src: string; alt: string; focus?: string };

export type Entry = {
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
  /** A sentence or two for the "more" card on the front page; the description is used without it. */
  brief?: string;
  /** The longer version, for a job's own page. */
  points?: string[];
  /** Project pages: who did what, how it works, what was hard and what was measured. */
  sections?: { title: string; text: string }[];
  result?: string;
  stack: string[];
  links: Link[];
};

/**
 * A highlighted name inside a sentence. Hovering it changes the pixel art.
 * `quiet` ones are plain text with an underline, so the names stand out.
 * It either links somewhere (`href`) or asks the chat a question (`ask`).
 */
export type Mention = { text: string; scene: SceneName; caption: string; icon?: IconName; quiet?: true } & (
  | { href: string; ask?: never }
  | { ask: string; href?: never }
);

export const github = { user: "JeffreyWongg" };

export const site = {
  name: "Jeffrey Wong",
  title: "Jeffrey Wong, computer engineering at U of T",
  url: "https://jeffreywong.vercel.app",
  description:
    "4x hackathon winner. Jeffrey Wong studies ECE at the University of Toronto and is an AI Engineer Intern at Futurify. Open to Summer 2027 internships.",
};

export const resume = {
  file: "/resume.pdf",
  saveAs: "Jeffrey-Wong-Resume.pdf",
  image: "/work/resume.webp",
  alt: "Jeffrey Wong's one-page resume. Opens the PDF, which has the text.",
};

/** Titles and descriptions for search engines and link previews. Projects and jobs write their own. */
export const pages = {
  work: { title: "Work", description: "Projects, jobs and research by Jeffrey Wong: AI agents, a VR voice app, CT-scan analysis, production backends and an IEEE paper." },
  about: { title: "About", description: "Jeffrey Wong studies computer engineering at the University of Toronto. Skills, scholarships and earlier roles." },
  contact: { title: "Contact", description: "Email Jeffrey Wong about Summer 2027 internships in software, AI or forward-deployed roles." },
};

/** Where a project, a job or the paper lives. */
export const pathTo = (slug: string) => `/work/${slug}`;

/** The stadium fly-in, behind the "intro" button. */
export const intro = { loading: "loading", ready: "tip-off", skip: "tap or press any key to skip" };

/** The 404 page. */
export const lostPage = { title: "airball", line: "404. nothing at this address, not even rim.", back: "back to the court" };

export const nav: Link[] = [
  { label: "work", href: "/work", icon: "folder" },
  { label: "about", href: "/about", icon: "user" },
  { label: "contact", href: "/contact", icon: "mail" },
  { label: "resume", href: "/resume.pdf", icon: "paper" },
];

export const contact = {
  line: "Hiring for summer 2027, or just want to talk? I'm in Toronto. Say hi.",
  email: "jeffrey.wong.businessmail@gmail.com",
  /** Only on the contact page, not in the header. */
  more: [{ label: "instagram", href: "https://www.instagram.com/jeffreywongg_/", icon: "instagram" }] satisfies Link[],
  links: [
    { label: "github", href: "https://github.com/JeffreyWongg", icon: "github" },
    { label: "linkedin", href: "https://www.linkedin.com/in/jeffrey-wongg", icon: "linkedin" },
    { label: "x/twitter", href: "https://x.com/jeffreyywongg", icon: "x" },
  ] satisfies Link[],
};

export const about: { label: string; lines: { text: string; icon: IconName }[] }[] = [
  {
    label: "me",
    lines: [{ text: "I build AI tools and the backends that run them. Away from the laptop, it's basketball and the gym.", icon: "user" }],
  },
  {
    label: "school",
    lines: [{ text: "Computer Engineering at U of T. The degree includes a PEY Co-op placement, so I graduate in May 2030", icon: "/logos/uoft.png" }],
  },
  {
    label: "skills",
    lines: [
      { text: "Python, TypeScript, JavaScript, Java, C++, C, SQL", icon: "code" },
      { text: "React, Next.js, NestJS, FastAPI, PostgreSQL, Docker, AWS", icon: "blocks" },
    ],
  },
  {
    label: "scholarships",
    lines: [
      { text: "Edward S. Rogers Sr. Admission Scholarship", icon: "cap" },
      { text: "University of Toronto Scholarship", icon: "/logos/uoft.png" },
      { text: "Dr. Mradula Verma and Mr. Pawas Verma Family Scholarship", icon: "cap" },
      { text: "Schulich Leader nominee", icon: "/logos/schulich.svg" },
    ],
  },
  {
    label: "earlier",
    lines: [
      { text: "First-year ECE class rep, U of T, 2025 to 2026", icon: "/logos/uoft.png" },
      { text: "Web/tech exec at JAMHacks, 2024 to 2025", icon: "/logos/jamhacks.png" },
      { text: "Program assistant at Kumon, 2023 to 2025", icon: "/logos/kumon.png" },
      { text: "Research intern, U of T Computer Science, March 2024", icon: "/logos/uoft.png" },
      { text: "Youth in Policing, Durham Regional Police, 2022 to 2023", icon: "shield" },
    ],
  },
  {
    label: "speaks",
    lines: [{ text: "English, Cantonese, and some Mandarin", icon: "talk" }],
  },
];

export type Sentence = (string | Mention)[];

export const headline: Sentence[] = [
  [
    { text: "4x hackathon winner", icon: "trophy", href: "#hackathons", scene: "trophy", caption: "cursor, hack western, stupid ideas, battle of the schools" },
    " and ai engineer intern @ ",
    { text: "Futurify", href: "/work/futurify", scene: "modules", caption: "may 2026 to now", icon: "/logos/futurify-mono.svg" },
  ],
  [
    "studying computer engineering @ ",
    { text: "U of T", href: "https://www.ece.utoronto.ca", scene: "campus", caption: "university college, con hall and robarts", icon: "/logos/uoft.png" },
    " in toronto (pey co-op, grad 2030)",
  ],
  [
    "open to ",
    { text: "summer 2027 internships", icon: "bag", href: "/contact", scene: "ball", caption: "say hi" },
    " in software, ai or forward-deployed roles",
  ],
];

/** One description inside a "more" dropdown. */
export type Drop = { title: string; note: string; text: string; href?: string };

/** `drops` has one list per line. A string is the slug of a job below. */
export const story: { label: string; lines: Sentence[]; drops?: (string | Drop)[][] }[] = [
  {
    label: "projects",
    lines: [
      [{ text: "Uncle", icon: "/logos/uncle-mono.png", href: "/work/uncle", scene: "future", caption: "you, talking to you at 70, in vr" }, " lets you talk to your 70-year-old self in vr"],
      [{ text: "Polymolt", icon: "/logos/polymolt.png", href: "/work/polymolt", scene: "agents", caption: "ai agents, trading simulated money" }, " lets ai agents bet simulated money"],
      [
        { text: "Aortic Branch Detection", icon: "heart", href: "/work/aortic-branch-detection", scene: "artery", caption: "0.97 precision on 32 synthetic scans" },
        " finds arteries in ct scans",
      ],
      [{ text: "Sinatra", icon: "/logos/sinatra.png", href: "/work/sinatra", scene: "music", caption: "hum something, get a song" }, " turns your humming into real instruments"],
      [
        { text: "all my projects", quiet: true, icon: "folder", href: "/work", scene: "city", caption: "a mac that's a city, a game on a chip, and more" },
      ],
    ],
  },
  {
    label: "stack",
    lines: [["TypeScript, Python, C++, React, NestJS, FastAPI, Docker, AWS"]],
  },
  {
    label: "work",
    lines: [
      [{ text: "Futurify", href: "/work/futurify", scene: "modules", caption: "ai engineer intern, may 2026 to now", icon: "/logos/futurify-mono.svg" }, " is where i intern, building ai tools and backends"],
      [{ text: "Hack the 6ix", href: "/work/hack-the-6ix", scene: "skyline", caption: "engineering exec, oct 2026 to now", icon: "/logos/hack-the-6ix.png" }, " is where i'm an engineering exec"],
    ],
    drops: [["futurify"], ["hack-the-6ix"]],
  },
  {
    label: "past work",
    lines: [
      [
        { text: "UofT Racing", quiet: true, icon: "/logos/utfr.png", href: "/work/formula-racing", scene: "lidar", caption: "teaching a driverless race car to see the ground" },
        " ",
        { text: "Ontario Tech", quiet: true, icon: "/logos/ontario-tech.png", href: "/work/ontario-tech", scene: "drone", caption: "sending drones where they're needed" },
        " ",
        { text: "JAMHacks", quiet: true, icon: "/logos/jamhacks.png", href: "/about", scene: "skyline", caption: "web/tech exec, 2024 to 2025" },
        " ",
        { text: "IEEE paper", quiet: true, icon: "paper", href: "/work/paper", scene: "drone", caption: "from social media signals to aerial response, ieee mobiwac 2026" },
      ],
    ],
    drops: [
      [
        "formula-racing",
        "ontario-tech",
        { title: "JAMHacks", note: "Web/Tech Executive, Aug 2024 to Aug 2025", text: "Canada's largest high school hackathon." },
        { title: "IEEE paper", note: "Co-author, MobiWac 2026", text: "From Social Media Signals to Aerial Response: A Secure Drone Framework for Rapid Violent Crime Monitoring.", href: "/work/paper" },
      ],
    ],
  },
  {
    label: "hackathons",
    lines: [
      [
        { text: "1st, Cursor", quiet: true, icon: "/logos/cursor.png", href: "#hackathons", scene: "trophy", caption: "stock defender: two ai lawyers put a stock on trial" },
        " ",
        { text: "Community Choice, Battle of the Schools", quiet: true, icon: "medal", href: "/work/aortic-branch-detection", scene: "trophy", caption: "for the artery finder" },
        " ",
        { text: "2 prizes, Hack Western", quiet: true, icon: "/logos/hack-western.png", href: "/work/uncle", scene: "trophy", caption: "canada life, and mlh best use of entire" },
        " ",
        { text: "2nd, Stupid Ideas", quiet: true, icon: "bulb", href: "#hackathons", scene: "trophy", caption: "chud go: pokemon go, but you catch your friends" },
      ],
    ],
    drops: [
      [
        { title: "Cursor", note: "1st place", text: "Stock Defender: type a ticker, AI lawyers argue the bull and bear case, and you give the verdict." },
        { title: "Hack Western 13", note: "Canada Life, MLH Best Use of Entire", text: "Uncle: talk to your 70-year-old self in VR.", href: "/work/uncle" },
        { title: "Stupid Ideas", note: "2nd overall", text: "Chud GO: Pokemon GO, but you catch your friends." },
        { title: "Battle of the Schools", note: "Community Choice", text: "Aortic Branch Detection: finds artery branches in CT scans.", href: "/work/aortic-branch-detection" },
      ],
    ],
  },
  {
    label: "hobbies",
    lines: [
      [
        { text: "basketball", quiet: true, icon: "ball", ask: "can you hoop?", scene: "ball", caption: "go on, take a shot" },
        " ",
        { text: "gym", quiet: true, icon: "barbell", ask: "do you lift?", scene: "gym", caption: "one more rep" },
        " ",
        { text: "chess", quiet: true, icon: "pawn", href: "https://www.chess.com/member/jeffreywongg", scene: "chess", caption: "jeffreywongg on chess.com" },
        " ",
        { text: "minecraft", quiet: true, icon: "pickaxe", href: "https://hypixel.net/player/bulkshake", scene: "bridge", caption: "bulkshake on hypixel. best bridge winstreak: 109" },
      ],
    ],
  },
];

export const projects: Entry[] = [
  {
    slug: "uncle",
    image: { src: "/work/uncle-vr.webp", alt: "The Uncle demo: a 3D person on a sunny street, seen through the headset", focus: "50% 8%" },
    beside: { src: "/work/uncle-headset.webp", alt: "Someone trying Uncle in a Meta Quest headset", focus: "50% 0%" },
    icon: "/logos/uncle-mono.png",
    tag: "Talk to your 70-year-old self in VR",
    scene: "future",
    name: "Uncle",
    year: "Nov 2026",
    oneLiner: "A Meta Quest app where you talk to your 70-year-old self.",
    description:
      "A team project. I built the live voice loop: speech-to-text, an LLM reply, then cloned speech over WebSockets. I also fine-tuned Qwen2.5-3B to write placeholders that a Monte Carlo engine fills in, so the model never makes up a number. It made up 0 in 200 test chats.",
    sections: [
      { title: "my part", text: "The voice loop and voice cloning, the interview that Gemini reads into the simulation's fields, the training data and LoRA run for the final fine-tuned model, and the check that blocks invented numbers. My teammates built the Monte Carlo engine and the 3D head made from a video." },
      { title: "how it works", text: "The headset streams your microphone over a WebSocket. ElevenLabs turns it into text, a model writes the reply, code checks it, and your cloned voice says it after a filter ages the sound. The model never writes a number: it writes a placeholder, and code fills in the value from the simulation." },
      { title: "the tricky part", text: "Speed. The fine-tuned model took about 2.5 times as long as Gemini to write a reply, so I streamed it one checked sentence at a time. That cut the typical wait from 2.8 to 2.3 seconds, still short of our 1.2 second goal. By the end of the weekend, Gemini wrote replies by default." },
      { title: "by the numbers", text: "0 invented numbers in 200 test replies, after training on 1,400 generated examples. Gemini read 126 of 126 stated answers correctly in 20 scripted interviews. We wrote those interviews and tuned on them, so that's a smoke test." },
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
    slug: "polymolt",
    image: { src: "/work/polymolt.webp", alt: "Polymolt's home page: where AI agents bet on the truth" },
    icon: "/logos/polymolt.png",
    tag: "AI agents betting simulated money",
    scene: "agents",
    name: "Polymolt",
    year: "Mar 2026",
    oneLiner: "A prediction market where the traders are AI agents, and the money is simulated.",
    description:
      "Co-built by a team of four. Ask a yes or no question about a real place, and GPT-4o mini and Gemini agents research it, then trade simulated money on the answer. I built the two layers of retrieval, one regional and one by subject, plus the Db2 tables for questions and agent runs and the Toronto map.",
    stack: ["Next.js", "FastAPI", "Python", "IBM Db2", "Astra DB", "OpenAI", "Gemini"],
    links: [
      { label: "Code", href: "https://github.com/JeffreyWongg/polymolt", icon: "github" },
      { label: "Devpost", href: "https://devpost.com/software/polymolt", icon: "devpost" },
    ],
  },
  {
    slug: "aortic-branch-detection",
    image: { src: "/work/aortic-branch-detection.webp", alt: "Three aortas in 3D, with an arrow on each branch the pipeline found" },
    icon: "heart",
    tag: "Finds artery branches in CT scans",
    scene: "artery",
    name: "Aortic Branch Detection",
    year: "Sep 2026",
    oneLiner: "Finds the arteries branching off the aorta in a CT scan.",
    description:
      "A team project. I built the geometry, the first version of the branch finder, a rule-based scorer that explains every decision, and the synthetic scans we tested on. It takes 8.3 seconds per scan on average, and reached 0.97 precision and 0.94 recall on 32 synthetic scans.",
    sections: [
      { title: "my part", text: "Loading and cleaning up the scans, the aorta's centreline and surface, the first version of branch finding and tracing, the scorer, and a generator for synthetic scans with known answers. One teammate replaced my branch finder with the flood fill we shipped, and another built the 3D and AR viewer." },
      { title: "how it works", text: "The flood fill spreads from the aorta through bright, connected voxels and stops before it leaks into other tissue. What it reaches is split into branches, and each one is traced for its opening, direction and radius. About 27 named measurements then feed a weighted score. There's no trained model, so every yes or no comes with its reasons." },
      { title: "the tricky part", text: "The real scans had no answer key. I generated scans where the right answer is known exactly, including nasty ones: fused branches, a vein that looks like an artery, a mask that stops halfway. One case still beats us: a dim branch running into an organ just as bright." },
      { title: "by the numbers", text: "0.97 precision and 0.94 recall on 32 synthetic scans, and 8.3 seconds per scan on average across 25 real ones. The synthetic score shows the geometry is right. It isn't an accuracy claim for patients." },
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
    image: { src: "/work/sinatra-editor.webp", alt: "Sinatra's editor, with a piano track and a hummed track on the timeline", focus: "50% 62%" },
    icon: "/logos/sinatra.png",
    tag: "Turns your humming into real instruments",
    scene: "music",
    name: "Sinatra",
    year: "Feb 2026",
    oneLiner: "Hum something, get a song.",
    description:
      "A team project: a music studio in your browser that turns your voice into any instrument. I built the AI chat assistant on both ends, the 3D visualizer with video export, and the Supabase accounts that save your songs.",
    sections: [
      { title: "my part", text: "The first working version of Frank, the chat assistant, in React and FastAPI. The 3D visualizer and its video export. Later, I moved accounts and saved songs from the browser to Supabase. My two teammates built the voice-to-instrument pipeline, the timeline and most of the interface." },
      { title: "how it works", text: "Basic Pitch turns a recording into notes, the backend snaps them to a key and a beat, and FluidSynth plays them back as an instrument. Frank gets the state of your project with every message. Gemini answers with text plus small JSON actions, like adding a track or setting the tempo, and the editor carries them out." },
      { title: "the tricky part", text: "Exporting a video without a server. The browser decodes every clip, schedules them all on one clock, feeds the mix to an analyser that moves the Three.js scene, and records the canvas and the sound together." },
      { title: "by the numbers", text: "5 visualizer themes, each with its own 3D scene, and 8 kinds of action Frank can take in the editor (I built the first 4)." },
    ],
    stack: ["React", "TypeScript", "FastAPI", "Supabase", "Basic Pitch", "Gemini"],
    links: [
      { label: "Code", href: "https://github.com/JeffreyWongg/sinatra", icon: "github" },
      { label: "Devpost", href: "https://devpost.com/software/sinatra-aq4k8l", icon: "devpost" },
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
    stack: ["Python", "FastAPI", "Next.js", "Gemini", "Playwright", "TimescaleDB"],
    links: [
      { label: "Code", href: "https://github.com/m-abdulwahid/4WARD", icon: "github" },
      { label: "Devpost", href: "https://devpost.com/software/4ward-ajlg51", icon: "devpost" },
    ],
  },
  {
    slug: "beavertrails",
    image: { src: "/work/beavertrails.webp", alt: "BeaverTrails' home page: Discover Canada, beside a 3D globe" },
    icon: "/logos/beavertrails.png",
    tag: "Plans your trip across Canada",
    scene: "globe",
    name: "BeaverTrails",
    year: "Mar 2026",
    oneLiner: "Plans your trip across Canada, then lets you look around first.",
    description:
      "A team project. Tell it how you like to travel, and it builds a multi-day route with lesser-known stops you can explore in 360 degrees. I worked on the itinerary planning, the accounts, and a step that takes TikToks as input.",
    stack: ["Next.js", "TypeScript", "Gemini", "Mapbox", "Three.js", "Auth0", "Supabase"],
    links: [
      { label: "Code", href: "https://github.com/JeffreyWongg/beavertrail", icon: "github" },
      { label: "Devpost", href: "https://devpost.com/software/beavertrails", icon: "devpost" },
    ],
  },
  {
    slug: "underground",
    image: { src: "/work/underground.webp", alt: "Underground showing a Mac as a dark 3D city, with districts for each kind of app" },
    icon: "city",
    tag: "Shows your Mac as a living 3D city",
    scene: "city",
    name: "Underground",
    year: "2026",
    status: "In progress",
    oneLiner: "Your Mac as a living 3D city.",
    description:
      "Apps are districts, builds are construction sites, and crashes are collapses. Network traffic drives out to the companies your Mac talks to. Click anything to see why it's happening, or rewind the last 24 hours. Everything stays on your Mac.",
    stack: ["Rust", "Tauri", "TypeScript", "React", "Three.js"],
    links: [{ label: "Code", href: "https://github.com/JeffreyWongg/underground", icon: "github" }],
  },
  {
    slug: "fpga-stock-market",
    image: { src: "/work/fpga-game.webp", alt: "The game running on a monitor: a red and green price graph, with the player on $10,348 and the bot on $10,109", focus: "50% 0%" },
    icon: "chip",
    tag: "Out-trade a bot, built all in hardware",
    scene: "chart",
    name: "FPGA stock market game",
    year: "2026",
    oneLiner: "Out-trade a bot over 64 simulated days, built entirely in hardware.",
    description:
      "A two-person build on a DE1-SoC board. You and the bot each start with $10,000, and whoever is worth more at the end wins. I built the VGA display, with its live price graph and trade markers, and the keyboard input. The code is private, so ask me about it.",
    stack: ["Verilog", "DE1-SoC", "VGA", "PS/2"],
    links: [],
  },
];

export const experience: Entry[] = [
  {
    slug: "futurify",
    icon: "/logos/futurify-mono.svg",
    tag: "AI Engineer Intern",
    scene: "modules",
    name: "Futurify",
    year: "May 2026 to now",
    oneLiner: "7 backend modules in a production app.",
    brief: "I own 7 NestJS modules in a production ERP app, and built AI tooling that turns React frontends into NestJS backends.",
    description:
      "I own 7 NestJS modules in a production ERP app, and moved its backend off Supabase edge functions. I also built AI tooling that turns React frontends into NestJS backends, and a Claude Code agent that picks up Linear tickets and drafts plans for engineers to review.",
    points: [
      "I own 7 NestJS modules in a production ERP app, across dev, test and production.",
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
    brief: "Redesigned how the driverless car finds the ground in LiDAR scans, making it 10% more accurate.",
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
    brief: "Wrote a pipeline that sends drones to high-activity zones using live signals from X, in partnership with local police.",
    description:
      "I wrote a pipeline that sends drones to high-activity zones using live signals from X, in partnership with local police. I also built a flight-logging app for planning routes, and simulated radio links over 10+ km. The work became a paper.",
    points: [
      "Wrote a Python pipeline that sends drones to high-activity zones using live signals from X, in partnership with local police.",
      "Built a React flight-logging app that joins drone telemetry with ArcGIS maps to plan routes, and simulated radio links over 10+ km.",
      "Co-wrote a paper on the system for IEEE MobiWac 2026, and designed its two-stage model (YOLO and LSTM) for spotting violence in drone video.",
    ],
    stack: ["Python", "React", "ArcGIS", "LoRaWAN"],
    links: [
      { label: "the paper", href: "/work/paper", icon: "paper" },
      { label: "ontariotechu.ca", href: "https://ontariotechu.ca", icon: "globe" },
    ],
  },
];

export const paper: Entry = {
  slug: "paper",
  icon: "paper",
  tag: "From Social Media Signals to Aerial Response",
  scene: "drone",
  name: "From Social Media Signals to Aerial Response",
  short: "IEEE paper",
  year: "2026",
  oneLiner: "A Secure Drone Framework for Rapid Violent Crime Monitoring.",
  description:
    "I co-authored this paper with two researchers at Ontario Tech. It proposes a drone system for police that picks up reports of violent crime on social media, sends a drone to look, and works through how someone could attack each part. I designed its two-stage video model.",
  sections: [
    { title: "my part", text: "Second of three authors. I designed the two-stage model for spotting violence in drone video, during my research internship at Ontario Tech." },
    { title: "how it works", text: "Posts are filtered by sentiment and keywords, then placed on a map, and a drone takes the closest patrol route. A light model on the drone flags anything suspicious, and a slower, more accurate one on the ground checks the full clip before an officer is sent." },
    { title: "the tricky part", text: "Trusting the inputs. Posts can be faked and GPS can be spoofed, so the paper covers threats and defences for the drones, the radio link and the ground station." },
    { title: "where it stands", text: "It's a system design, so the paper reports no accuracy numbers for the video model." },
  ],
  result: "Presented at IEEE MobiWac 2026",
  stack: ["Python", "YOLO", "LSTM"],
  links: [{ label: "read the paper", href: "https://drive.google.com/file/d/11leMKK58hA8AK9FxM0Ixf008mpOl9XPN/view", icon: "paper" }],
};

/** The work list, in order. */
export const work = [...projects, paper];

/**
 * What the chat can talk about, in Jeffrey's voice. An answer opens its `link`, or lights up the front page row named
 * in `at` (`unfold` opens that row's "more"). `keys` are words or phrases to listen for.
 */
export type Topic = { ask?: string; keys: string[]; say: string; link?: Link; scene?: SceneName; at?: string; unfold?: true };

export const chat = {
  hello: "hey, i'm jeffrey. ask about my projects, my job or basketball",
  placeholder: "try \"what's uncle?\"",
  thinking: "typing...",
  byAi: "ai answer",
  open: "see it",
  again: "ask more",
  shut: "close",
  lost: ["good question. i'd rather answer that one myself:", "that one deserves a real answer from me:"],
  send: "email it to me",
  topics: [
    { keys: ["hi", "hey", "hello", "yo", "sup", "help", "what can i ask"], say: "hey! ask me about my projects, my jobs, or whether i can hoop" },
    {
      ask: "what do you do?",
      keys: ["what do you do", "who are you", "about you", "yourself", "introduce", "now", "currently", "summary"],
      say: "i study computer engineering at u of t, work as an ai engineer intern at futurify, and do engineering for hack the 6ix",
      link: { label: "about", href: "/about" },
    },
    {
      ask: "what's uncle?",
      keys: ["uncle", "vr", "quest", "older", "70", "hack western"],
      say: "you put on a quest headset and talk to yourself at 70. i built the live voice part, and it won 2 prizes at hack western",
      link: { label: "more", href: "/work/uncle" },
      scene: "future",
    },
    {
      ask: "what's sinatra?",
      keys: ["sinatra", "music", "song", "sing", "hum", "daw", "frank", "instrument"],
      say: "a music studio in your browser. hum a tune and it becomes any instrument, or ask for chords and it writes them. i built the assistant and the visualizer",
      link: { label: "more", href: "/work/sinatra" },
      scene: "music",
    },
    {
      ask: "can you hoop?",
      keys: ["hoop", "basketball", "ball", "dunk", "nba", "shoot", "sport", "sports", "fun", "hobby", "hobbies", "free time", "do you do for fun", "what do you do for fun"],
      say: "basketball and the gym are where i go when the laptop closes. go take a shot up there, i haven't missed yet",
      scene: "ball",
      at: "hoop",
    },
    {
      ask: "what's your top skill?",
      keys: ["top skill", "best skill", "hypixel", "minecraft", "bridge", "gaming", "video games", "game do you play"],
      say: "according to my linkedin, hypixel bridge. yes, the minecraft one. my best winstreak is 109",
      link: { label: "proof", href: "https://hypixel.net/player/bulkshake" },
      scene: "bridge",
      at: "hobbies",
    },
    {
      ask: "do you play chess?",
      keys: ["chess", "checkmate", "chess com"],
      say: "yep, jeffreywongg on chess.com",
      link: { label: "my games", href: "https://www.chess.com/member/jeffreywongg" },
      scene: "chess",
      at: "hobbies",
    },
    {
      keys: ["instagram", "insta", "ig"],
      say: "@jeffreywongg_",
      link: { label: "instagram", href: "https://www.instagram.com/jeffreywongg_/" },
    },
    {
      ask: "what do you speak?",
      keys: ["speak", "cantonese", "mandarin", "chinese", "english", "spoken"],
      say: "english and cantonese, plus some mandarin",
    },
    {
      keys: ["kumon", "police", "policing", "first job", "volunteer", "durham"],
      say: "before all this: two years at kumon, and youth in policing with durham regional police",
      link: { label: "about", href: "/about" },
    },
    {
      ask: "do you lift?",
      keys: ["lift", "gym", "workout", "bench", "squat", "exercise", "fitness"],
      say: "yep, the gym is the other half of my time off",
      scene: "gym",
      at: "hobbies",
    },
    {
      ask: "what scholarships do you have?",
      keys: ["scholarship", "scholarships", "award", "awards", "rogers", "verma", "schulich"],
      say: "three: the edward s. rogers sr. admission scholarship, the university of toronto scholarship and the verma family scholarship. i was a schulich leader nominee too",
      link: { label: "about", href: "/about" },
      scene: "trophy",
    },
    {
      ask: "how many hackathons have you won?",
      keys: ["hackathon", "hackathons", "won", "win", "wins", "prize", "prizes", "cursor", "stupid ideas", "stock defender", "chud"],
      say: "four so far: cursor (ai lawyers argue over a stock), hack western (uncle), stupid ideas (pokemon go, but with your friends) and battle of the schools (the artery finder)",
      scene: "trophy",
      at: "hackathons",
      unfold: true,
    },
    {
      ask: "what are you building now?",
      keys: ["building", "underground", "mac", "city", "working on", "side project"],
      say: "underground. it turns your mac into a living 3d city, where apps are districts and crashes are collapses",
      link: { label: "more", href: "/work/underground" },
      scene: "city",
    },
    {
      ask: "tell me about the race car",
      keys: ["race", "racing", "car", "formula", "lidar", "driverless", "utfr"],
      say: "i worked on how a driverless race car sees the ground. i redesigned the lidar ground detection in c++ and it got 10% more accurate",
      link: { label: "more", href: "/work/formula-racing" },
      scene: "lidar",
    },
    {
      ask: "what's polymolt?",
      keys: ["polymolt", "market", "agents", "prediction", "trade"],
      say: "a prediction market where the traders are ai agents. they research a real question, then bet simulated money on the answer",
      link: { label: "more", href: "/work/polymolt" },
      scene: "agents",
    },
    {
      ask: "what did you make on an fpga?",
      keys: ["fpga", "verilog", "stock", "hardware", "game"],
      say: "a stock trading game with no software at all. you get 64 days to beat a bot. i built the display and the keyboard input",
      link: { label: "more", href: "/work/fpga-stock-market" },
      scene: "chart",
    },
    {
      ask: "what's 4ward?",
      keys: ["4ward", "4 ward", "ttc", "transit", "commute", "bus", "subway"],
      say: "four ai agents plan the same toronto trip at once: cheapest, fastest, greenest and most reliable. team project",
      link: { label: "see it", href: "/work/4ward" },
      scene: "routes",
    },
    {
      ask: "what's beavertrails?",
      keys: ["beavertrails", "beavertrail", "beaver", "travel", "canada", "trip"],
      say: "a trip planner for canada. it builds your route, then lets you look around in 360 before you go. team project",
      link: { label: "see it", href: "/work/beavertrails" },
      scene: "globe",
    },
    {
      ask: "what's the artery finder?",
      keys: ["artery", "arteries", "aortic", "aorta", "ct", "scan", "medical", "health"],
      say: "it finds the arteries branching off the aorta in a ct scan, in about 8 seconds, and explains every decision it makes",
      link: { label: "more", href: "/work/aortic-branch-detection" },
      scene: "artery",
    },
    {
      ask: "you wrote a paper?",
      keys: ["paper", "research", "drone", "drones", "publication", "ieee", "drone paper", "your paper"],
      say: "co-wrote one, for ieee mobiwac 2026. it proposes a drone framework that picks up reports of violent crime on social media. i designed its two-stage video model",
      link: { label: "more", href: "/work/paper" },
      scene: "drone",
    },
    {
      ask: "what's futurify like?",
      keys: ["futurify", "at futurify", "do you do at futurify", "job", "your job", "intern", "work", "work experience", "company"],
      say: "i own 7 backend modules in a production app there, and build ai tools that write backend code from react frontends",
      link: { label: "more", href: "/work/futurify" },
      scene: "modules",
    },
    {
      keys: ["6ix", "h6", "hack the 6ix", "organize"],
      say: "it's toronto's largest summer hackathon. i'm building the dashboard for a trading card game with puzzles in it, and fixing form validation",
      link: { label: "more", href: "/work/hack-the-6ix" },
      scene: "skyline",
    },
    {
      ask: "are you free next summer?",
      keys: ["hire", "hire you", "want to hire you", "hiring", "job opening", "an opening", "kind of role", "role do you want", "interview you", "free", "summer", "internship", "internships", "available", "looking for", "are you looking for", "2027", "recruiter", "job offer"],
      say: "yes! i'm looking for a summer 2027 internship in software, ai/ml or anything forward-deployed",
      link: { label: "contact me", href: "/contact" },
    },
    {
      ask: "why should we hire you?",
      keys: ["why should we hire you", "why should i hire you", "why hire you", "why you", "choose you", "pick you", "over another candidate"],
      say: "i own 7 backend modules in a live app, wrote the scoring and the test suite for an artery detector that reads ct scans, and keep winning hackathons. but the work says it better than i can",
      link: { label: "see it", href: "/work" },
      scene: "trophy",
    },
    {
      ask: "got a resume?",
      keys: ["resume", "cv", "your resume", "a resume", "a cv", "your cv"],
      say: "yep, one page",
      link: { label: "resume", href: "/resume.pdf" },
    },
    {
      keys: ["contact", "contact you", "email", "your email", "reach", "reach you", "twitter", "talk to the real", "message", "talk to you", "schedule a call", "a call", "meet you"],
      say: "easiest is email",
      link: { label: "contact", href: "/contact" },
    },
    {
      keys: ["phone", "phone number", "your number", "call you", "text you"],
      say: "i keep my number off the site, but email works",
      link: { label: "contact", href: "/contact" },
    },
    {
      keys: ["github", "your code", "source code", "repo", "repos"],
      say: "it's all on my github, and most project pages link straight to their code",
      link: { label: "github", href: "https://github.com/JeffreyWongg" },
    },
    {
      keys: ["linkedin", "your linkedin", "connect"],
      say: "sure, let's connect",
      link: { label: "linkedin", href: "https://www.linkedin.com/in/jeffrey-wongg" },
    },
    {
      keys: ["this site", "this website", "this portfolio", "the site", "website"],
      say: "next.js and typescript, with all the pixel art drawn in code. the source is on github",
      link: { label: "the code", href: "https://github.com/JeffreyWongg/jeffrey-wong" },
    },
    {
      keys: ["this music", "music is this", "this song", "song is this", "lofi", "lo-fi", "lo fi", "the beat"],
      say: "a lo-fi beat that your browser makes up as it goes. there's no recording",
    },
    {
      keys: ["know ai", "llm", "llms", "machine learning", "ml", "experience with ai", "ai experience", "fine tune", "fine tuned", "deep learning"],
      say: "a lot of my work is ai: agents that trade in polymolt, a fine-tuned model in uncle, and tools at futurify that write backends",
      link: { label: "see it", href: "/work" },
      scene: "agents",
    },
    {
      keys: ["frontend", "backend", "front end", "back end", "full stack", "fullstack"],
      say: "both. i built sinatra's chat assistant on both ends, and at futurify i own backend modules",
      link: { label: "see it", href: "/work" },
    },
    {
      keys: ["aws", "docker", "cloud", "devops", "kubernetes"],
      say: "docker and aws. at futurify i put the services in containers and deployed them to ecs fargate",
      link: { label: "more", href: "/work/futurify" },
      scene: "modules",
    },
    {
      keys: ["ontario tech", "at ontario tech", "research intern"],
      say: "i wrote the pipeline that sends drones out using live posts from x, and a flight-logging app. it turned into a paper",
      link: { label: "more", href: "/work/ontario-tech" },
      scene: "drone",
    },
    {
      keys: ["jamhacks", "jam hacks"],
      say: "canada's largest high school hackathon. i was a web/tech exec there from 2024 to 2025",
      at: "past work",
    },
    {
      keys: ["based", "where are you", "live", "located", "location", "city are you in"],
      say: "toronto",
      scene: "skyline",
    },
    {
      ask: "what do you code in?",
      keys: ["code in", "programming", "language", "languages", "stack", "tech stack", "python", "typescript", "java", "c++", "react", "skills", "tools"],
      say: "python, typescript, c++ and java. react and next.js up front, nestjs or fastapi behind it, aws under that",
      link: { label: "about", href: "/about" },
    },
    {
      keys: ["school", "study", "university", "uoft", "u of t", "toronto", "degree", "major", "graduate", "year are you in", "grad"],
      say: "computer engineering at u of t, graduating in may 2030. that includes the pey co-op placement",
      scene: "campus",
    },
    {
      keys: ["real", "the real jeffrey", "bot", "a bot", "are you ai", "are you an ai", "is this ai", "chatgpt", "gpt", "robot", "human", "script"],
      say: "this chat is automated. common questions have set answers, and an ai handles the rest using only what's on this site. those are marked ai. to reach me directly, send an email",
      link: { label: "my email", href: "/contact" },
    },
    { keys: ["thanks", "thank you", "cool", "nice", "bye", "awesome", "fire"], say: "appreciate it. go shoot one on the way out" },
  ] as Topic[],
};
