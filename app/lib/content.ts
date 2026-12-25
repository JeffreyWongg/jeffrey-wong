// Every word about Jeffrey lives here. Unknowns stay visible as "[TODO: ...]".

export type Link = { label: string; href: string };

export type Project = {
  slug: string;
  name: string;
  year: string;
  status?: string;
  oneLiner: string;
  description: string;
  result?: string;
  stack: string[];
  links: Link[];
};

export type Role = {
  title: string;
  org: string;
  dates: string;
  summary: string;
};

export const site = {
  name: "Jeffrey Wong",
  description:
    "Jeffrey Wong studies ECE at the University of Toronto and is an AI Engineer Intern at Futurify. Open to Summer 2027 internships.",
};

export const nav: Link[] = [
  { label: "work", href: "#work" },
  { label: "experience", href: "#experience" },
  { label: "contact", href: "#contact" },
];

export const hero = {
  intro: "[TODO: one-line intro]",
  status: "Open to Summer 2027 internships",
  stats: [
    { value: "4", label: "hackathon wins" },
    { value: "1", label: "research paper" },
    { value: "ECE", label: "@ UofT" },
  ],
};

export const projects: Project[] = [
  {
    slug: "fpga-stock-market",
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
    title: "AI Engineer Intern",
    org: "Futurify",
    dates: "May 2026 to present",
    summary:
      "I own 7 NestJS modules in a production ERP app, and built AI tooling that turns React frontends into NestJS backends.",
  },
  {
    title: "Engineering Executive",
    org: "Hack the 6ix",
    dates: "Oct 2026 to present",
    summary: "[TODO: one line on what you build or own]",
  },
  {
    title: "Driverless Perception Developer",
    org: "University of Toronto Formula Racing",
    dates: "Sep 2025 to Apr 2026",
    summary:
      "Redesigned the LiDAR ground-segmentation algorithm in C++ and raised ground-detection accuracy by 10%.",
  },
  {
    title: "Research Intern",
    org: "Ontario Tech University",
    dates: "Jun 2025 to Aug 2025",
    summary:
      "Wrote a Python pipeline that sends drones to high-activity zones using live signals from X, in partnership with local police.",
  },
];

export const research = {
  title: "Secure Drone Framework for Violent Crime Monitoring",
  venue: "Presented at IEEE MobiWac 2026",
  role: "Co-author",
  summary:
    "Drones dispatched by crime signals on social media. I designed the two-stage model (YOLO and LSTM) that spots violence in drone video in near real time.",
  link: "[TODO: paper link]",
};

export const contact = {
  line: "Hiring for Summer 2027, or just want to talk? Email me.",
  email: "jeffrey.wong.businessmail@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/JeffreyWongg" },
    { label: "LinkedIn", href: "https://linkedin.com/in/jeffrey-wongg" },
  ] satisfies Link[],
  missing: ["[TODO: X link]", "[TODO: resume PDF]"],
};
