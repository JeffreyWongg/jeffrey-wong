// Every word about Jeffrey lives here.
import type { SceneName } from "./scenes";

export type Link = { label: string; href: string };

/** Anything that opens in its own panel: a project, a job, the paper. */
export type Entry = {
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

/** A highlighted name inside a sentence. Hovering it changes the pixel art. */
export type Mention = { text: string; href: string; scene: SceneName; caption: string; logo?: string };

export const github = { user: "JeffreyWongg" };

export const site = {
  name: "Jeffrey Wong",
  description:
    "Jeffrey Wong studies ECE at the University of Toronto and is an AI Engineer Intern at Futurify. Open to Summer 2027 internships.",
};

export const nav: Link[] = [
  { label: "work", href: "#work" },
  { label: "about", href: "#about" },
  { label: "contact", href: "#contact" },
];

export const contact = {
  line: "Hiring for summer 2027, or just want to talk? Say hi.",
  email: "jeffrey.wong.businessmail@gmail.com",
  links: [
    { label: "github", href: "https://github.com/JeffreyWongg" },
    { label: "linkedin", href: "https://linkedin.com/in/jeffrey-wongg" },
    { label: "x", href: "https://x.com/jeffreyywongg" },
  ] satisfies Link[],
};

export const about: { label: string; lines: string[] }[] = [
  {
    label: "school",
    lines: ["BASc in Computer Engineering + PEY Co-op, University of Toronto, class of 2030"],
  },
  {
    label: "hackathons",
    lines: [
      "1st place, Cursor",
      "2 prizes, Hack Western 13",
      "2nd overall, Stupid Ideas",
      "Community Choice, Battle of the Schools",
    ],
  },
  {
    label: "awards",
    lines: [
      "Edward S. Rogers Sr. Admission Scholarship",
      "University of Toronto Scholarship",
      "Verma Family Scholarship",
      "CCC Senior School Champion",
    ],
  },
  {
    label: "also",
    lines: ["First-year ECE class rep, 2025 to 2026", "Web/tech exec at JAMHacks, 2024 to 2025"],
  },
];

export const intro: (string | Mention)[][] = [
  [
    "electrical & computer engineering @ ",
    { text: "U of T", href: "https://www.ece.utoronto.ca", scene: "scope", caption: "class of 2030", logo: "/logos/uoft.png" },
    ", in toronto",
  ],
  [
    "looking for ",
    { text: "summer 2027 internships", href: "#contact", scene: "ball", caption: "say hi" },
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

export const projects: Entry[] = [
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

export const experience: Entry[] = [
  {
    slug: "futurify",
    tag: "AI Engineer Intern",
    scene: "modules",
    name: "Futurify",
    year: "May 2026 to now",
    oneLiner: "7 backend modules in a production app.",
    description:
      "I own 7 NestJS modules in a production ERP app, and moved its backend off Supabase edge functions. I also built AI tooling that turns React frontends into NestJS backends, and a Claude Code agent that picks up Linear tickets and drafts plans for engineers to review.",
    stack: ["NestJS", "Docker", "AWS", "OAuth 2.0"],
    links: [{ label: "futurify.io", href: "https://futurify.io" }],
  },
  {
    slug: "hack-the-6ix",
    tag: "Engineering Executive",
    scene: "skyline",
    name: "Hack the 6ix",
    year: "Oct 2026 to now",
    oneLiner: "Toronto's largest summer hackathon.",
    description: "I'm on the engineering team for Toronto's largest summer hackathon.",
    stack: [],
    links: [{ label: "hackthe6ix.com", href: "https://hackthe6ix.com" }],
  },
  {
    slug: "formula-racing",
    tag: "Driverless Perception",
    scene: "lidar",
    name: "UofT Formula Racing",
    year: "Sep 2025 to Apr 2026",
    oneLiner: "Ground detection, 10% more accurate.",
    description:
      "I redesigned the LiDAR ground-segmentation algorithm for the driverless car. Ground detection got 10% more accurate, with fewer false positives to confuse path planning. I also built live views of the point clouds, so the team could debug the hardware.",
    stack: ["C++", "LiDAR", "Foxglove"],
    links: [{ label: "team github", href: "https://github.com/UTFR" }],
  },
  {
    slug: "ontario-tech",
    tag: "Research Intern",
    scene: "drone",
    name: "Ontario Tech",
    year: "Jun to Aug 2025",
    oneLiner: "Sending drones where they're needed.",
    description:
      "I wrote a pipeline that sends drones to high-activity zones using live signals from X, in partnership with local police. I also built a flight-logging app for planning routes, and simulated radio links over 10+ km. The work became a paper.",
    stack: ["Python", "React", "ArcGIS", "LoRaWAN"],
    links: [
      { label: "the paper", href: "#paper" },
      { label: "ontariotechu.ca", href: "https://ontariotechu.ca" },
    ],
  },
];

export const paper: Entry = {
  slug: "paper",
  tag: "IEEE MobiWac 2026",
  scene: "drone",
  name: "From Social Media Signals to Aerial Response",
  year: "2026",
  oneLiner: "Drones sent out by crime signals on social media.",
  description:
    "A secure drone framework for rapid violent crime monitoring: it finds signs of violent crime in social media posts, then sends a drone. I co-authored it and designed the two-stage model that spots violence in drone video in near real time.",
  result: "Presented at IEEE MobiWac 2026",
  stack: ["Python", "YOLO", "LSTM"],
  links: [{ label: "read the paper", href: "https://drive.google.com/file/d/11leMKK58hA8AK9FxM0Ixf008mpOl9XPN/view" }],
};
