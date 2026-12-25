# Jeffrey Wong's portfolio

![Jeffrey Wong's name beside a pixel art basketball stadium](app/opengraph-image.png)

A portfolio with some basketball in it. It sits on a pixel court, every project and job has its own page, and a small pixel version of me answers questions.

## What's in it

- **Pixel art drawn in code.** Hover over a project and the art changes to match. Every scene is drawn on a canvas and dithered down to dots.
- **A ball you can shoot,** and a three-on-three game that plays itself behind the page.
- **A stadium fly-in** behind the "intro" button. It never holds up the page.
- **Mini Jeffrey.** Common questions get scripted answers. Anything else goes to an AI model that can only use facts from this site: each answer has to quote one, or it gets thrown away.
- **A live GitHub graph,** refreshed every hour, with the exact count for each day.
- **Lo-fi music** made on the spot with Web Audio, with no audio files. It's off until you turn it on.
- **Light and dark themes,** an app-style layout on phones, and support for reduced motion.

## Built with

Next.js 16, React 19, TypeScript and Tailwind CSS 4. The art, the 3D stadium and the music use no extra libraries. The AI answers run on Groq.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

The AI answers need a Groq API key in `.env.local`. Without one, everything else still works and the chat sticks to its scripted answers.

```bash
GROQ_API_KEY=your-key
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site for development |
| `npm run build` | Builds it for production |
| `npm run start` | Runs the production build |
| `npm run lint` | Checks the code |
| `npm test` | Checks the chat's answers, and that every link and picture exists |

## Where things are

| Path | What |
|---|---|
| `app/lib/content.ts` | Almost all the words on the site |
| `app/(site)/layout.tsx` | What stays put on every page: header, art, chat and tab bar |
| `app/(site)/page.tsx` | The front page |
| `app/(site)/work/[slug]/` | A page for each project and job, with its link preview picture |
| `app/components/` | The pieces of the page |
| `app/lib/scenes.ts` | The pixel art scenes |
| `app/lib/stadium.ts` | The 3D stadium in the intro |
| `app/lib/pickup.ts` | The three-on-three game |
| `app/lib/lofi.ts` | The music |
| `app/api/ask/route.ts` | The AI answers, with their limits and fact checks |
| `app/globals.css` | Colours and styles |

## Credits

Fonts: [DM Mono](https://github.com/googlefonts/dm-mono) and Jersey 10, both under the SIL Open Font License. Logos belong to their owners.
