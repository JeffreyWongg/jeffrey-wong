// Every word about Jeffrey lives here.
import type { SceneName } from "./scenes";

export type Link = { label: string; href: string };

export type Project = {
  slug: string;
  scene: SceneName;
  name: string;
  year: string;
  status?: string;
  oneLiner: string;
  /** Short note for the work list. */
  tag: string;
  description: string;
  result?: string;
  stack: string[];
  links: Link[];
};

export type Role = {
  org: string;
  href: string;
  scene: SceneName;
  title: string;
  dates: string;
};

/** A highlighted name inside a sentence. Hovering it changes the pixel art. */
export type Mention = { text: string; href: string; scene: SceneName; caption: string; logo?: string };

export const github = { user: "JeffreyWongg" };

export const site = {
  name: "Jeffrey Wong",
  description:
    "Jeffrey Wong studies ECE at the University of Toronto and is an AI Engineer Intern at Futurify. Open to Summer 2027 internships.",
};

const email = "jeffrey.wong.businessmail@gmail.com";

export const nav: Link[] = [
  { label: "work", href: "#work" },
  { label: "email", href: `mailto:${email}` },
  { label: "github", href: "https://github.com/JeffreyWongg" },
  { label: "linkedin", href: "https://linkedin.com/in/jeffrey-wongg" },
];

export const intro: (string | Mention)[][] = [
  [
    "electrical & computer engineering @ ",
    { text: "U of T", href: "https://www.ece.utoronto.ca", scene: "scope", caption: "class of 2030", logo: "/logos/uoft.png" },
    ", in toronto",
  ],
  [
    "looking for ",
    { text: "summer 2027 internships", href: `mailto:${email}`, scene: "ball", caption: "email me" },
  ],
];

export const story: (string | Mention)[][] = [
  [
    "ai engineer intern @ ",
    { text: "Futurify", href: "https://futurify.io", scene: "modules", caption: "7 backend modules in a production app", logo: "/logos/futurify.svg" },
    ", engineering @ ",
    { text: "Hack the 6ix", href: "https://hackthe6ix.com", scene: "skyline", caption: "toronto's largest summer hackathon", logo: "/logos/hack-the-6ix.png" },
  ],
  [
    "before that, lidar for driverless race cars @ ",
    { text: "UofT Formula Racing", href: "https://github.com/UTFR", scene: "lidar", caption: "ground detection, 10% more accurate" },
    " and drone research @ ",
    { text: "Ontario Tech", href: "https://ontariotechu.ca", scene: "drone", caption: "sending drones where they're needed", logo: "/logos/ontario-tech.png" },
  ],
  [
    "made ",
    { text: "uncle", href: "#uncle", scene: "voice", caption: "won 2 prizes at hack western 13" },
    " to talk to your 70-year-old self, and ",
    { text: "polymolt", href: "#polymolt", scene: "agents", caption: "gpt-4o and gemini, trading" },
    ", a market where ai agents trade",
  ],
  [
    "also ",
    { text: "underground", href: "#underground", scene: "city", caption: "your mac as a living 3d city" },
    ", ",
    { text: "an fpga trading game", href: "#fpga-stock-market", scene: "chart", caption: "64 days, you against a bot" },
    " and ",
    { text: "an artery finder", href: "#aortic-branch-detection", scene: "artery", caption: "8.3 seconds per ct scan" },
  ],
  [
    "co-authored ",
    { text: "a paper", href: "#paper", scene: "drone", caption: "presented at ieee mobiwac 2026" },
    " on spotting violence from drones",
  ],
  ["4× hackathon winner. away from the screen: basketball and the gym"],
];

export const projects: Project[] = [
  {
    slug: "fpga-stock-market",
    tag: "Verilog",
    scene: "chart",
    name: "FPGA stock market game",
    year: "2026",
    oneLiner: "Out-trade a bot over 64 simulated days, built entirely in hardware.",
    description:
      "A two-person build on a DE1-SoC board. You and the bot each start with $10,000, and whoever is worth more at the end wins. I built the VGA display, with its live price graph and trade markers, and the keyboard input.",
    stack: ["Verilog", "DE1-SoC", "VGA", "PS/2"],
    links: [],
  },
  {
    slug: "underground",
    tag: "In progress",
    scene: "city",
    name: "Underground",
    year: "2026",
    status: "In progress",
    oneLiner: "Your Mac as a living 3D city.",
    description:
      "Apps are districts, builds are construction sites, and crashes are collapses. Network traffic drives out to the companies your Mac talks to. Click anything to see why it's happening, or rewind the last 24 hours. Everything stays on your Mac.",
    stack: ["Rust", "Tauri", "TypeScript", "React", "Three.js"],
    links: [{ label: "Code", href: "https://github.com/JeffreyWongg/underground" }],
  },
  {
    slug: "uncle",
    tag: "2 prizes, Hack Western 13",
    scene: "voice",
    name: "Uncle",
    year: "2026",
    oneLiner: "A Meta Quest app where you talk to your 70-year-old self.",
    description:
      "A team project. I built the live voice loop: speech-to-text, an LLM reply, then cloned speech over WebSockets. I also fine-tuned Qwen2.5-3B to write placeholders that a Monte Carlo engine fills in, so the model never makes up a number. It made up 0 in 200 test chats.",
    result: "Won Canada Life and MLH Best Use of Entire at Hack Western 13",
    stack: ["Node.js", "WebSockets", "Python", "Gemini", "vLLM", "ElevenLabs"],
    links: [
      { label: "Code", href: "https://github.com/e-yang6/uncle" },
      { label: "Demo video", href: "https://www.youtube.com/watch?v=54cPOywvbCI" },
    ],
  },
  {
    slug: "aortic-branch-detection",
    tag: "Community Choice winner",
    scene: "artery",
    name: "Aortic Branch Detection",
    year: "2026",
    oneLiner: "Finds the arteries branching off the aorta in a CT scan.",
    description:
      "The pipeline detects each branch and fits its opening, direction and radius in 8.3 seconds per scan on average. A rule-based scorer explains every decision. On 32 synthetic scans it reached 0.97 precision and 0.94 recall.",
    result: "Won Community Choice at Battle of the Schools",
    stack: ["Python", "NumPy", "SciPy", "scikit-image", "trimesh", "Three.js"],
    links: [{ label: "Code", href: "https://github.com/e-yang6/tung-tung-saharteries" }],
  },
  {
    slug: "polymolt",
    tag: "Next.js, FastAPI",
    scene: "agents",
    name: "Polymolt",
    year: "2026",
    oneLiner: "A prediction market where the traders are AI agents.",
    description:
      "A team project. GPT-4o and Gemini agents research live events, then trade on the outcome. I designed two layers of retrieval, one regional and one by subject, plus the SQL schema and the FastAPI services around it.",
    stack: ["Next.js", "FastAPI", "Python", "IBM Db2", "Astra DB", "OpenAI", "Gemini"],
    links: [
      { label: "Live site", href: "https://polymolt.vercel.app" },
      { label: "Code", href: "https://github.com/JeffreyWongg/polymolt" },
    ],
  },
];

export const experience: Role[] = [
  {
    org: "Futurify",
    href: "https://futurify.io",
    scene: "modules",
    title: "AI Engineer Intern",
    dates: "May 2026 to now",
  },
  {
    org: "Hack the 6ix",
    href: "https://hackthe6ix.com",
    scene: "skyline",
    title: "Engineering Executive",
    dates: "Oct 2026 to now",
  },
  {
    org: "UofT Formula Racing",
    href: "https://github.com/UTFR",
    scene: "lidar",
    title: "Driverless Perception Developer",
    dates: "Sep 2025 to Apr 2026",
  },
  {
    org: "Ontario Tech",
    href: "https://ontariotechu.ca",
    scene: "drone",
    title: "Research Intern",
    dates: "Jun to Aug 2025",
  },
];

export const paper: Project = {
  slug: "paper",
  tag: "IEEE MobiWac 2026",
  scene: "drone",
  name: "Secure Drone Framework for Violent Crime Monitoring",
  year: "2026",
  oneLiner: "Drones sent out by crime signals on social media.",
  description:
    "Drones dispatched by crime signals on social media. I co-authored the paper and designed the two-stage model that spots violence in drone video in near real time.",
  result: "Presented at IEEE MobiWac 2026",
  stack: ["Python", "YOLO", "LSTM"],
  links: [],
};
