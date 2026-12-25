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

/**
 * A highlighted name inside a sentence. Hovering it changes the pixel art.
 * It either links somewhere (`href`) or asks pixel Jeffrey a question (`ask`).
 */
export type Mention = { text: string; scene: SceneName; caption: string; logo?: string } & (
  | { href: string; ask?: never }
  | { ask: string; href?: never }
);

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
      "Schulich Leader nominee",
    ],
  },
  {
    label: "contests",
    lines: [
      "CCC Senior School Champion",
      "Cayley Contest distinction",
    ],
  },
  {
    label: "also",
    lines: ["First-year ECE class rep, 2025 to 2026", "Web/tech exec at JAMHacks, 2024 to 2025"],
  },
];

export type Sentence = (string | Mention)[];

export const intro: Sentence[] = [
  [
    "computer engineering @ ",
    { text: "U of T", href: "https://www.ece.utoronto.ca", scene: "scope", caption: "class of 2030", logo: "/logos/uoft.png" },
    ", on ",
    { text: "3 scholarships", ask: "what scholarships do you have?", scene: "trophy", caption: "edward s. rogers sr. admission, university of toronto, verma family" },
  ],
  [
    "looking for ",
    { text: "summer 2027 internships", href: "#contact", scene: "ball", caption: "say hi" },
    " in software, ai or forward-deployed",
  ],
];

export const story: { label: string; lines: Sentence[] }[] = [
  {
    label: "now",
    lines: [
      [
        "ai engineer intern @ ",
        { text: "Futurify", href: "https://futurify.io", scene: "modules", caption: "toronto, may 2026 to now", logo: "/logos/futurify.svg" },
        ", owning ",
        { text: "7 backend modules", href: "#futurify", scene: "modules", caption: "live in a production app" },
      ],
      [
        "engineering exec @ ",
        { text: "Hack the 6ix", href: "https://hackthe6ix.com", scene: "skyline", caption: "toronto's largest summer hackathon", logo: "/logos/hack-the-6ix.png" },
      ],
    ],
  },
  {
    label: "before",
    lines: [
      [
        "made a driverless race car ",
        { text: "see 10% better", href: "#formula-racing", scene: "lidar", caption: "lidar ground detection, redesigned in c++" },
        " @ ",
        { text: "UofT Racing", href: "https://github.com/UTFR", scene: "lidar", caption: "university of toronto formula racing" },
      ],
      [
        "drone research @ ",
        { text: "Ontario Tech", href: "https://ontariotechu.ca", scene: "drone", caption: "sending drones where they're needed", logo: "/logos/ontario-tech.png" },
        " that became ",
        { text: "an ieee paper", href: "#paper", scene: "drone", caption: "presented at ieee mobiwac 2026" },
      ],
    ],
  },
  {
    label: "built",
    lines: [
      [{ text: "sinatra", href: "#sinatra", scene: "music", caption: "hum something, get a song" }, " turns your humming into real instruments"],
      [{ text: "uncle", href: "#uncle", scene: "future", caption: "you, talking to you at 70, in vr" }, " sits you down with yourself at 70, in vr"],
      [{ text: "polymolt", href: "#polymolt", scene: "agents", caption: "gpt-4o and gemini, trading" }, " lets ai agents bet on real events"],
      [
        { text: "artery finder", href: "#aortic-branch-detection", scene: "artery", caption: "0.97 precision on 32 synthetic scans" },
        " reads a ct scan in ~8 seconds, ",
        { text: "and more", href: "#work", scene: "city", caption: "a mac that's a city, a game on a chip" },
      ],
    ],
  },
  {
    label: "won",
    lines: [
      [
        { text: "1st, Cursor", ask: "how many hackathons have you won?", scene: "trophy", caption: "1st place, cursor hackathon" },
        " ",
        { text: "2 prizes, Hack Western", href: "#uncle", scene: "trophy", caption: "canada life, and mlh best use of entire" },
        " ",
        { text: "2nd, Stupid Ideas", ask: "how many hackathons have you won?", scene: "trophy", caption: "2nd overall, stupid ideas hackathon" },
      ],
      [
        { text: "Community Choice, Battle of the Schools", href: "#aortic-branch-detection", scene: "trophy", caption: "for the artery finder" },
        " ",
        { text: "CCC school champion", ask: "what's the ccc?", scene: "trophy", caption: "senior school champion, waterloo's computing contest" },
      ],
    ],
  },
  {
    label: "offline",
    lines: [
      [
        { text: "basketball", ask: "can you hoop?", scene: "ball", caption: "go on, take a shot" },
        " and ",
        { text: "the gym", ask: "do you lift?", scene: "gym", caption: "one more rep" },
      ],
    ],
  },
];

export const projects: Entry[] = [
  {
    slug: "sinatra",
    tag: "Live, try it",
    scene: "music",
    name: "Sinatra",
    year: "Feb 2026",
    oneLiner: "Hum something, get a song.",
    description:
      "A team project: a music studio in your browser. Sing or hum, and it turns your voice into any instrument in real time. Ask for a chord progression in plain words and the AI assistant, Frank, writes it as a new track. Sessions save as you go.",
    stack: ["React", "TypeScript", "FastAPI", "Supabase", "Basic Pitch", "Gemini"],
    links: [
      { label: "Try it", href: "https://sinatra-daw.vercel.app" },
      { label: "Code", href: "https://github.com/JeffreyWongg/sinatra" },
    ],
  },
  {
    slug: "uncle",
    tag: "2 prizes, Hack Western 13",
    scene: "future",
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

/** What pixel Jeffrey can talk about. `keys` are words or phrases to listen for. */
export type Topic = { ask?: string; keys: string[]; say: string; link?: Link; scene?: SceneName };

export const chat = {
  hello: "hey, i'm the pixel version. ask me something",
  placeholder: "ask me anything",
  lost: [
    "nobody taught me that one yet. the real me would know:",
    "that's above my pixel count. try the real me:",
  ],
  topics: [
    { keys: ["hi", "hey", "hello", "yo", "sup"], say: "hey! ask me about my projects, my jobs, or whether i can hoop" },
    {
      ask: "what do you do?",
      keys: ["what do you do", "who are you", "about you", "yourself", "introduce", "now", "currently"],
      say: "i study computer engineering at u of t, work as an ai engineer intern at futurify, and do engineering for hack the 6ix",
      link: { label: "about", href: "#about" },
    },
    {
      ask: "what's uncle?",
      keys: ["uncle", "vr", "quest", "older", "70", "hack western"],
      say: "you put on a quest headset and talk to yourself at 70. i built the live voice part, and it won 2 prizes at hack western",
      link: { label: "more", href: "#uncle" },
      scene: "future",
    },
    {
      ask: "what's sinatra?",
      keys: ["sinatra", "music", "song", "sing", "hum", "daw", "instrument", "frank"],
      say: "a music studio in your browser. hum a tune and it becomes any instrument, or ask for chords and it writes them",
      link: { label: "more", href: "#sinatra" },
      scene: "music",
    },
    {
      ask: "can you hoop?",
      keys: ["hoop", "basketball", "ball", "dunk", "nba", "shoot", "sport", "sports", "fun", "hobby", "hobbies", "free time"],
      say: "basketball and the gym are where i go when the laptop closes. click the hoop up there, i haven't missed yet",
      scene: "ball",
    },
    {
      ask: "do you lift?",
      keys: ["lift", "gym", "workout", "bench", "squat", "exercise", "fitness"],
      say: "yep, the gym is the other half of my time off",
      scene: "gym",
    },
    {
      ask: "what scholarships do you have?",
      keys: ["scholarship", "scholarships", "award", "awards", "rogers", "verma", "schulich"],
      say: "three: the edward s. rogers sr. admission scholarship, the university of toronto scholarship and the verma family scholarship. i was a schulich leader nominee too",
      link: { label: "about", href: "#about" },
      scene: "trophy",
    },
    {
      ask: "what's the ccc?",
      keys: ["ccc", "contest", "contests", "waterloo", "cayley", "competitive"],
      say: "waterloo's canadian computing competition. i was my school's champion at the senior level, and got distinction in the cayley math contest",
      scene: "trophy",
    },
    {
      ask: "how many hackathons have you won?",
      keys: ["hackathon", "hackathons", "won", "win", "wins", "prize", "prizes", "cursor", "stupid ideas"],
      say: "four so far: 1st at cursor, 2 prizes at hack western 13, 2nd at stupid ideas, and community choice at battle of the schools",
      scene: "trophy",
    },
    {
      ask: "what are you building now?",
      keys: ["building", "underground", "mac", "city", "working on", "side project"],
      say: "underground. it turns your mac into a living 3d city, where apps are districts and crashes are collapses",
      link: { label: "more", href: "#underground" },
      scene: "city",
    },
    {
      ask: "tell me about the race car",
      keys: ["race", "racing", "car", "formula", "lidar", "driverless", "utfr"],
      say: "i worked on how a driverless race car sees the ground. i redesigned the lidar ground detection in c++ and it got 10% more accurate",
      link: { label: "more", href: "#formula-racing" },
      scene: "lidar",
    },
    {
      ask: "what's polymolt?",
      keys: ["polymolt", "market", "agents", "prediction", "trade"],
      say: "a prediction market where the traders are ai agents. they research live events, then bet on what happens",
      link: { label: "more", href: "#polymolt" },
      scene: "agents",
    },
    {
      ask: "what did you make on an fpga?",
      keys: ["fpga", "verilog", "stock", "hardware", "game"],
      say: "a stock trading game with no software at all. you get 64 days to beat a bot. i built the display and the keyboard input",
      link: { label: "more", href: "#fpga-stock-market" },
      scene: "chart",
    },
    {
      ask: "what's the artery finder?",
      keys: ["artery", "arteries", "aortic", "aorta", "ct", "scan", "medical", "health"],
      say: "it finds the arteries branching off the aorta in a ct scan, in about 8 seconds, and explains every decision it makes",
      link: { label: "more", href: "#aortic-branch-detection" },
      scene: "artery",
    },
    {
      ask: "you wrote a paper?",
      keys: ["paper", "research", "drone", "drones", "publication", "ieee", "ontario tech", "police"],
      say: "co-wrote one! it's about sending drones to violent crime faster. i designed the part that spots violence in the video",
      link: { label: "more", href: "#paper" },
      scene: "drone",
    },
    {
      ask: "what's futurify like?",
      keys: ["futurify", "job", "intern", "work", "company"],
      say: "i own 7 backend modules in a production app there, and build ai tools that write backend code from react frontends",
      link: { label: "more", href: "#futurify" },
      scene: "modules",
    },
    {
      keys: ["6ix", "h6", "hack the 6ix", "organize"],
      say: "it's toronto's largest summer hackathon, and i'm on the engineering team",
      link: { label: "more", href: "#hack-the-6ix" },
      scene: "skyline",
    },
    {
      ask: "are you free next summer?",
      keys: ["hire", "hiring", "free", "summer", "internship", "internships", "available", "2027", "recruiter", "job offer"],
      say: "yes! i'm looking for a summer 2027 internship in software, ai/ml or anything forward-deployed",
      link: { label: "contact me", href: "#contact" },
    },
    {
      keys: ["contact", "email", "reach", "linkedin", "twitter", "talk to the real", "message"],
      say: "easiest is email",
      link: { label: "contact", href: "#contact" },
    },
    {
      ask: "what do you code in?",
      keys: ["code in", "language", "languages", "stack", "tech", "python", "typescript", "java", "c++", "react", "skills", "tools"],
      say: "python, typescript, c++ and java. react and next.js up front, nestjs or fastapi behind it, aws under that",
    },
    {
      keys: ["school", "study", "university", "uoft", "u of t", "toronto", "degree", "major", "graduate", "year"],
      say: "computer engineering at u of t, class of 2030",
      scene: "scope",
    },
    {
      keys: ["real", "bot", "ai", "chatgpt", "gpt", "robot", "human", "script"],
      say: "nope, not an ai. just a small script in an orange jersey with a good memory",
    },
    { keys: ["thanks", "thank you", "cool", "nice", "bye", "awesome", "fire"], say: "appreciate it. go shoot one on the way out" },
  ] as Topic[],
};
