# Jeffrey Wong's portfolio

**[jeffreywong.vercel.app](https://jeffreywong.vercel.app)**

[![The start of the demo: a flight over downtown Toronto at night into an arena with JEFFREY WONG on the court, lil jeff saying "hey, welcome!", then the front page, where the big picture changes as a cursor points at Underground, Uncle, Aortic and Sinatra.](.github/readme/demo.gif)](https://jeffreywong.vercel.app)

That's the first 13 seconds of the demo. [Download the whole thing](https://raw.githubusercontent.com/JeffreyWongg/jeffrey-wong/main/.github/readme/demo.mp4): 29 seconds, with sound, 8 MB. It's drawn with the site's own code, not recorded off a screen.

A basketball arena at night, printed in dots. The front page fits on one screen, and everything on it opens in place.

## Things to try

- **Take a shot.** Click the hoop. The court behind the page lights up when it goes in.
- **Point at a project.** It says which part was mine, and the big picture turns into its animation.
- **Run your cursor down the sides.** The fans, the scoreboard and the painted names are nearly invisible until you find them. Clicking a fan starts the wave.
- **Ask lil jeff something.** He leans over the top of the big picture, and his own cursor clicks through the site to show you the answer. Ask for a tour, of everything or just the ones that use Python, and he takes them one at a time. On phones his desk is the menu, and he's behind it.
- **Open a project.** Its photos come on like an arena screen, dots first, with a lit caption underneath. Underground's and Sinatra's play a short demo.
- **Press "replay intro" or "music".** One replays the way in: the lights come on over downtown Toronto, the camera climbs over the lake and the traffic and drops into an arena where a game is already on, the court turns out to be the one behind the page, and lil jeff pops up to say welcome. The other makes a lo-fi beat on the spot, with no audio files.
- **Go to a page that doesn't exist.**

## How it works

![Eight of the site's animations, one after another: a headset talking to a moustache, robots betting, a barbell, a bedroom, a printer, project screens, a block bridge and a paper plane.](.github/readme/scenes.gif)

- **One printer for everything.** Each picture is a tiny greyscale drawing made in code. The same few lines (`app/lib/dither.ts`) turn it into dots of two colours, so light and dark mode need no extra art. Photos on project pages stay real.
- **Photos in two inks.** Every photo is printed in the page's own brown and cream. The cursor is a light that shows its real colours (`app/components/Photo.tsx`).
- **AI that has to show its source.** Common questions get written answers. The rest go to a model that can only use facts from this site: each answer has to quote one, or it gets thrown away.
- **A real contribution graph,** refreshed every hour. Busier days have more dots.
- **Made for phones too,** with a menu that floats clear of the browser's own bar, and full-screen pages. It also respects reduced motion.

## Built with

Next.js 16, React 19, TypeScript and Tailwind CSS 4. The art, the 3D arena and the music use no extra libraries. The AI answers run on Groq.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open [localhost:3000](http://localhost:3000).

The AI answers need a Groq API key in `.env.local`. Without one, everything else still works and the chat sticks to its scripted answers. The visit count in the footer needs a Vercel access token in `ANALYTICS_TOKEN`; without it, the footer leaves the number out.

```bash
GROQ_API_KEY=your-key
ANALYTICS_TOKEN=your-token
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
| `app/page.tsx` | The page |
| `app/work`, `app/about`, `app/contact` | The same things at addresses of their own, for sharing and search |
| `app/components/` | The pieces of the page |
| `app/lib/dither.ts` | Turns every picture into dots |
| `app/lib/scenes.ts` | The animations, and the hoop |
| `app/lib/stills.ts` | The small project pictures |
| `app/lib/stadium.ts` | The arena the camera drops into |
| `app/lib/toronto.ts` | The city round it, with the cars and the floodlights |
| `app/lib/pickup.ts` | The three-on-three game behind the page |
| `app/lib/lofi.ts` | The music |
| `app/lib/guide.ts` | lil jeff's cursor |
| `app/api/ask/route.ts` | The AI answers, with their limits and fact checks |
| `app/globals.css` | Colours and styles |
| `tests/` | The checks that run on every push |

## Credits

Fonts: [DM Mono](https://github.com/googlefonts/dm-mono) and Jersey 10, both under the SIL Open Font License. Logos belong to their owners.
