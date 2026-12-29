# Jeffrey Wong's portfolio

**[jeffreywong.vercel.app](https://jeffreywong.vercel.app)**

<picture>
  <source media="(prefers-color-scheme: light)" srcset=".github/readme/home-light.png">
  <img src=".github/readme/home-dark.png" alt="The front page: a pixel art arena with a basketball and hoop, four small project pictures, his jobs, awards, skills and hobbies, a contribution graph, and a pixel version of him leaning over the top of the arena picture.">
</picture>

A basketball arena at night, printed in dots. The front page fits on one screen, and everything on it opens in place.

![Eight of the site's animations, one after another: a headset talking to a moustache, robots betting, a barbell, a bedroom, a printer, project screens, a block bridge and a paper plane.](.github/readme/scenes.gif)

## Things to try

- **Take a shot.** Click the hoop. The court behind the page lights up when it goes in.
- **Point at a project.** It says which part was mine, and the big picture turns into its animation.
- **Run your cursor down the sides.** The fans, the scoreboard and the painted names are nearly invisible until you find them. Clicking a fan starts the wave.
- **Ask lil jeff something.** He leans over the top of the big picture, and his own cursor clicks through the site to show you the answer. Ask for a tour, of everything or just the ones that use Python, and he takes them one at a time. On phones his desk is the menu, and he's behind it.
- **Open a project, slowly if you can.** Its little picture grows into the big one, and every other dot on the page finds a new place.
- **Press "resume".** The whole site folds itself into the paper. Close it and it unfolds again.
- **Look at the photos on a project page.** They come on like an arena screen, dots first, with a lit caption underneath. Sinatra's plays a short demo.
- **Press "replay intro" or "music".** One replays the opening: a ball comes through my resume, and the scraps turn into this page. The other makes a lo-fi beat on the spot, with no audio files.
- **Go to a page that doesn't exist.**

## How it works

- **One printer for everything.** Each picture is a tiny greyscale drawing made in code. The same few lines (`app/lib/dither.ts`) turn it into dots of two colours, so light and dark mode need no extra art. Photos on project pages stay real.
- **One set of dots for the whole site.** Before a page changes, the screen is read as dots (`app/lib/snapshot.ts`), and the graphics card moves each one to where the next page needs it (`app/lib/morph.ts`, `app/lib/burst.ts`). It's plain WebGL2, with no library, and it's off for anyone who prefers reduced motion.
- **A sign with its own alphabet.** Every letter under a photo is drawn bulb by bulb (`app/lib/led.ts`).
- **AI that has to show its source.** Common questions get written answers. The rest go to a model that can only use facts from this site: each answer has to quote one, or it gets thrown away.
- **A real contribution graph,** refreshed every hour. Busier days have more dots.
- **Made for phones too,** with a menu that floats clear of the browser's own bar, and full-screen pages. It also respects reduced motion.

## Built with

Next.js 16, React 19, TypeScript and Tailwind CSS 4. The art, the animations and the music use no extra libraries. The AI answers run on Groq.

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
| `app/lib/led.ts` | The letters on the lit sign |
| `app/lib/scenes.ts` | The animations, and the hoop |
| `app/lib/stills.ts` | The small project pictures |
| `app/lib/flight.ts` | The fly-in: the camera, the ball and the shaders, in plain WebGL |
| `app/lib/world.ts` | The 3D city, name, arena and hoops it flies through |
| `app/lib/pickup.ts` | The three-on-three game behind the page |
| `app/lib/lofi.ts` | The music |
| `app/lib/guide.ts` | lil jeff's cursor |
| `app/api/ask/route.ts` | The AI answers, with their limits and fact checks |
| `app/globals.css` | Colours and styles |
| `tests/` | The checks that run on every push |

## Credits

Fonts: [DM Mono](https://github.com/googlefonts/dm-mono) and Jersey 10, both under the SIL Open Font License. Logos belong to their owners.
