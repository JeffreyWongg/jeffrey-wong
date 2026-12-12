// ✏️ EDIT ME — every [bracketed] value is a placeholder for your real content.
// Everything on the site reads from this file.

export type StationId = "home" | "about" | "food" | "projects" | "experience" | "contact";

export const STATIONS: { id: StationId; label: string; country: string }[] = [
  { id: "home", label: "home", country: "Hoop Land" },
  { id: "about", label: "about", country: "Home Sweet Home" },
  { id: "food", label: "food", country: "Snack Town" },
  { id: "projects", label: "projects", country: "Tech Valley" },
  { id: "experience", label: "experience", country: "Scoreboard City" },
  { id: "contact", label: "contact", country: "Mailbox Bay" },
];

/* ───────── home / hero ───────── */
export const HERO = {
  name: "Jeffrey Wong",
  tagline: "i build things for the web, mostly around basketball, food and tech.",
  interests: ["basketball", "food", "technology"],
  status: "[open to internships — summer 2027]", // ← your availability
  resumeHref: "/resume.pdf", // ← drop your PDF in /public/resume.pdf
  // basketball "box score" shown under the hero
  boxScore: [
    { label: "pos", value: "[PG]" },
    { label: "fav player", value: "[Player]" },
    { label: "team", value: "[Team]" },
    { label: "ppg", value: "[--]" },
  ],
};

/* ───────── about ───────── */
export const ABOUT = {
  bio: "[Two or three sentences about you — what you study, what you build, what gets you out of bed.]",
  photo: "", // ← e.g. "/me.jpg" (put it in /public). Leave empty to show the sketch frame.
  facts: [
    { label: "based in", value: "[City]" },
    { label: "studying", value: "[Major, School]" },
    { label: "currently", value: "[building / learning / reading …]" },
    { label: "fun fact", value: "[Something memorable]" },
  ],
};

/* ───────── food ───────── */
export const FOOD = {
  intro: "[One line on your relationship with food — cook, eater, or both?]",
  favourites: [
    { name: "[Dish #1]", note: "[Where / why it's the best]" },
    { name: "[Dish #2]", note: "[Where / why it's the best]" },
    { name: "[Dish #3]", note: "[Where / why it's the best]" },
  ],
  craving: "[What you're craving right now]",
};

/* ───────── projects ───────── */
export type ProjectEntry = {
  slug: string;
  name: string;
  tagline: string;
  year: string;
  description: string;
  image: string; // ← e.g. "/projects/courtvision.png" (in /public). Empty = sketch placeholder
  stack: string[];
  highlights: string[];
  links: { label: string; href: string }[];
};

export const PROJECTS: ProjectEntry[] = [
  {
    slug: "courtvision",
    name: "CourtVision",
    tagline: "Real-time AI overlay for basketball analytics.",
    year: "[2025]",
    description: "[2–3 sentences: the problem, what you built, what's interesting about it.]",
    image: "",
    stack: ["Python", "OpenCV", "React", "WebSockets"],
    highlights: ["[A result or metric]", "[Something technically hard you solved]"],
    links: [
      { label: "demo", href: "#" },
      { label: "code", href: "#" },
    ],
  },
  {
    slug: "polymolt",
    name: "Polymolt",
    tagline: "High-performance multiplayer game engine.",
    year: "[2024]",
    description: "[2–3 sentences: the problem, what you built, what's interesting about it.]",
    image: "",
    stack: ["Rust", "WebAssembly", "Three.js"],
    highlights: ["[A result or metric]", "[Something technically hard you solved]"],
    links: [{ label: "code", href: "#" }],
  },
  {
    slug: "beavertrails",
    name: "BeaverTrails",
    tagline: "Crowdsourced trail conditions and navigation.",
    year: "[2024]",
    description: "[2–3 sentences: the problem, what you built, what's interesting about it.]",
    image: "",
    stack: ["Next.js", "Supabase", "Mapbox GL"],
    highlights: ["[A result or metric]", "[Something technically hard you solved]"],
    links: [{ label: "demo", href: "#" }],
  },
];

export const SKILLS: { group: string; items: string[] }[] = [
  { group: "languages", items: ["[Lang]", "[Lang]", "[Lang]"] },
  { group: "frameworks", items: ["[Framework]", "[Framework]"] },
  { group: "tools", items: ["[Tool]", "[Tool]", "[Tool]"] },
];

/* ───────── experience ───────── */
export type ExperienceEntry = {
  role: string;
  org: string;
  period: string;
  bullets: string[];
};

export const EXPERIENCE: ExperienceEntry[] = [
  {
    role: "[Role title]",
    org: "[Company name]",
    period: "[2025]",
    bullets: ["[What you did, in one specific sentence.]", "[An outcome or metric.]"],
  },
  {
    role: "[Role title]",
    org: "[Company name]",
    period: "[2024]",
    bullets: ["[What you did, in one specific sentence.]"],
  },
  {
    role: "[Degree]",
    org: "[School name]",
    period: "[2022 — now]",
    bullets: ["[Coursework, honors, or activities.]"],
  },
];

/* ───────── contact ───────── */
export const CONTACT = {
  note: "[A friendly line: what you'd love to hear about.]",
  email: "[you@example.com]",
  github: "github.com/JeffreyWongg",
  linkedin: "linkedin.com/in/[handle]",
};
