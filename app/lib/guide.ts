import { closest } from "./answer";
import { chat, nav } from "./content";

/** Where an answer lives: a page (`href`) or a part of the front page (`at`). `hint` picks the paragraph to light up. */
export type Goal = { href?: string; at?: string; unfold?: boolean; hint: string; /** they asked to be taken there */ going?: boolean; /** a stop on a tour, so he shows the whole page and not one part */ tour?: boolean; /** he is on a page of its own, where all he can do is press the name and carry on from the front page */ away?: boolean };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const seen = (el: Element | null): el is HTMLElement => el instanceof HTMLElement && el.checkVisibility({ visibilityProperty: true }) && el.getClientRects().length > 0;
const find = (query: string) => [...document.querySelectorAll(query)].find(seen) ?? null;
const panel = () => {
  const el = document.getElementById(location.hash.slice(1));
  return el?.classList.contains("panel") ? el : null;
};

const LIT = "lit";
/** The light he moves around a page during a tour: one box that glides from part to part, with everything around it dim. */
const beam = () => document.querySelector<HTMLElement>(".beam");
export const undim = () => void delete beam()?.dataset.on;
export const unlight = () => (undim(), document.querySelectorAll(`.${LIT}`).forEach((el) => el.classList.remove(LIT)));
const LOOK = 1900; // ms on each part of a page during a tour

/**
 * The first hello. His cursor glides from him to the picture in the middle of the page, says who he is, and goes back,
 * so people see where he stands. It never blocks a click, and `stop` ends it at once.
 */
export async function greet(hand: HTMLElement, stop: AbortSignal, say: (text: string) => void) {
  const wait = (ms: number) =>
    new Promise<void>((done, fail) => {
      if (stop.aborted) return fail(stop.reason);
      const timer = setTimeout(done, ms);
      stop.addEventListener("abort", () => (clearTimeout(timer), fail(stop.reason)), { once: true });
    });
  const [hey, ask, over] = chat.greet;
  const put = (x: number, y: number) => (hand.style.translate = `${Math.round(x)}px ${Math.round(y)}px`);
  try {
    const me = find(".chat .jeff, .tabs .face")?.getBoundingClientRect();
    const stage = document.querySelector(".stage")?.getBoundingClientRect();
    if (!me || !stage) return;
    hand.dataset.hello = "";
    say(hey);
    hand.style.transition = "none";
    put(me.left + me.width / 2, me.top + me.height / 2);
    hand.getBoundingClientRect(); // so the next move starts here
    hand.style.transition = "";
    hand.dataset.on = "";
    put(stage.left + stage.width * 0.42, stage.top + stage.height * 0.4);
    await wait(2100);
    say(ask);
    await wait(1700);
    say(over);
    put(me.left - 8, me.top + me.height * 0.55);
    await wait(900);
    hand.dataset.press = "";
    await wait(1100);
  } finally {
    delete hand.dataset.on;
    delete hand.dataset.press;
    delete hand.dataset.hello;
  }
}

/**
 * lil jeff uses the site the way a visitor would: his cursor goes to the real links, clicks them, and stops at the
 * part that answers the question. Every step is reported, so people can see how to get there themselves.
 * Nothing on the page changes until his cursor has landed on the link and pressed it; `arrive` is called after that.
 * He takes the way a visitor would: a link that's on the screen, or else "work" in the menu and then the project there.
 * `stop` ends it at once; with Reduce motion there is no cursor, only the clicks and the steps.
 */
export async function guide(goal: Goal, hand: HTMLElement, stop: AbortSignal, step: (text: string) => void, arrive: () => void) {
  const still = calm();
  const wait = (ms: number) =>
    new Promise<void>((done, fail) => {
      if (stop.aborted) return fail(stop.reason);
      const timer = setTimeout(done, still ? 0 : ms);
      stop.addEventListener("abort", () => (clearTimeout(timer), fail(stop.reason)), { once: true });
    });

  /** The part of the window he isn't standing on. */
  const room = () => {
    const dock = document.querySelector(".chat.open .talk")?.getBoundingClientRect();
    const page = document.querySelector(".column")?.getBoundingClientRect();
    const over = dock && page && dock.left < page.right - 40; // on a wide window he stands beside the page
    if (!over || dock.top <= innerHeight * 0.3) return innerHeight;
    // on a phone he stands on top of his box, so what he points at has to clear his head too
    const head = find(".chat.open .me")?.getBoundingClientRect().top ?? dock.top;
    return Math.min(dock.top, head);
  };
  const frame = () =>
    new Promise<void>((done, fail) => {
      if (stop.aborted) return fail(stop.reason);
      const id = requestAnimationFrame(() => (stop.removeEventListener("abort", quit), done()));
      const quit = () => (cancelAnimationFrame(id), fail(stop.reason));
      stop.addEventListener("abort", quit, { once: true });
    });
  /** Waits until something has stopped moving, so he never aims at where it used to be. */
  const settle = async (el: HTMLElement) => {
    let was = NaN;
    const late = performance.now() + 1200;
    for (let same = 0; same < 4 && performance.now() < late; ) {
      await frame();
      const { left, top } = el.getBoundingClientRect();
      same = left + top === was ? same + 1 : 0;
      was = left + top;
    }
  };
  const reach = async (el: HTMLElement) => {
    await settle(el);
    const box = el.getBoundingClientRect();
    const fixed = el.closest(".tabs, .chat");
    // on the work page the big picture stays on screen, and nothing under it can be pressed
    const stage = document.querySelector("main > .stage");
    const lid = stage && !stage.contains(el) && getComputedStyle(stage).position === "sticky" ? stage.getBoundingClientRect().height + 84 : 72;
    if (!fixed && (box.top < lid + 12 || box.bottom > room() - 16)) {
      const middle = Math.max((room() + (lid > 72 ? lid : 0) - box.height) / 2, lid);
      scrollTo({ top: scrollY + box.top - middle, behavior: still ? "auto" : "smooth" });
      await wait(90);
      await settle(el);
    }
  };
  /** A point that is really on it, with nothing lying over it. */
  const aim = (el: HTMLElement) => {
    const box = el.getClientRects()[0] ?? el.getBoundingClientRect();
    const spots = [[0.6, 0.6], [0.3, 0.5], [0.8, 0.5], [0.5, 0.25], [0.1, 0.8]].map(([x, y]) => [Math.round(box.left + Math.min(box.width * x, 90 + 60 * x)), Math.round(box.top + Math.min(box.height * y, 60))]);
    return spots.find(([x, y]) => el.contains(document.elementFromPoint(x, y))) ?? spots[0];
  };
  let at = [0, 0]; // where the tip of his cursor is
  /** Moves his cursor, and the light with it if there is one to move. */
  const glide = async (to: number[], shine?: () => void) => {
    const far = Math.hypot(to[0] - at[0], to[1] - at[1]);
    // a longer way takes longer, like a real hand
    const long = `${Math.round(Math.min(380 + far * 0.45, 850))}ms`;
    hand.style.setProperty("--go", long);
    beam()?.style.setProperty("--go", long);
    hand.style.translate = `${to[0]}px ${to[1]}px`;
    hand.dataset.on = "";
    at = to;
    shine?.();
    await frame();
    await Promise.race([Promise.allSettled(hand.getAnimations().map((move) => move.finished)), wait(1200)]);
    await wait(0); // someone may have taken over on the way
  };
  const go = async (el: HTMLElement) => {
    await reach(el);
    for (let tries = 0; tries < 3; tries++) {
      const to = aim(el);
      if (Math.hypot(to[0] - at[0], to[1] - at[1]) < 3) return; // already there
      await glide(to);
    }
  };
  /** Points at a part of the page from its corner, so he doesn't stand on the words. */
  const show = async (el: HTMLElement) => {
    await reach(el);
    const { left, top, right, bottom, width, height } = el.getBoundingClientRect();
    const corner = [Math.round(Math.min(right - 24, innerWidth - 84)), Math.round(bottom - 2)];
    await glide(corner, () => {
      const box = beam();
      const from = box?.offsetParent?.getBoundingClientRect();
      if (!goal.tour || !box || !from) return light(el);
      const place = () => {
        box.style.translate = `${Math.round(left - from.left - 10)}px ${Math.round(top - from.top - 6)}px`;
        box.style.width = `${Math.round(width + 20)}px`;
        box.style.height = `${Math.round(height + 12)}px`;
      };
      if (box.dataset.on === undefined) {
        box.style.transition = "none"; // the first one opens where it is
        place();
        box.getBoundingClientRect();
        box.style.transition = "";
      } else place();
      box.dataset.on = "";
    });
  };
  const press = async (el: HTMLElement, text: string) => {
    await go(el);
    await wait(130);
    // one press, seen once: his cursor dips, and the link lights up with it
    hand.dataset.press = "";
    el.classList.add("touched");
    const release = () => {
      delete hand.dataset.press;
      el.classList.remove("touched");
    };
    try {
      await wait(150);
    } catch (over) {
      release();
      throw over;
    }
    setTimeout(release, 170);
    // opening a page moves the keyboard there, so put it back for the next question
    const typing = document.activeElement;
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, clientX: at[0], clientY: at[1] }));
    // a link counts once its page is really there
    const href = el.getAttribute("href");
    if (href?.startsWith("#") && href.length > 1) {
      const there = async () => {
        for (let n = 0; n < 12; n++) {
          if (location.hash === href && panel()) return true;
          await new Promise<void>((done, fail) => (stop.aborted ? fail(stop.reason) : setTimeout(done, 50)));
        }
        return false;
      };
      if (!(await there())) {
        location.hash = href;
        await there();
      }
    }
    if (typing instanceof HTMLInputElement) typing.focus({ preventScroll: true });
    step(text);
    await wait(240);
  };
  const light = (el: HTMLElement) => {
    unlight();
    el.classList.add(LIT);
  };

  // he starts from himself
  const me = find(".chat .jeff, .tabs .face")?.getBoundingClientRect();
  if (me && hand.dataset.on === undefined) {
    hand.style.transition = "none";
    at = [Math.round(me.left + me.width / 2), Math.round(me.top + me.height / 2)];
    hand.style.translate = `${at[0]}px ${at[1]}px`;
    hand.getBoundingClientRect(); // so the next move starts here
    hand.style.transition = "";
  }
  const menu = (href: string) => find(`nav a[href="${href}"]`);

  /** The way on at the end of a page is only the quickest way if it's in sight. */
  const near = (el: HTMLElement | null) => (el && el.getBoundingClientRect().bottom < room() - 16 ? el : null);

  try {
    const { href, at } = goal;
    if (goal.away) {
      const home = find('h1 a[href="/"]');
      if (home) await press(home, chat.steps.home);
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- the front page starts fresh
      else window.location.href = "/";
      return;
    }
    if (href?.endsWith(".pdf")) {
      const link = menu(href);
      if (link) await press(link, chat.steps.click(nav.find((item) => item.href === href)?.label ?? ""));
      return;
    }
    if (href?.startsWith("#")) {
      if (location.hash !== href) {
        const top = menu(href);
        const name = (top ? top.textContent : document.getElementById(href.slice(1))?.querySelector("h2")?.textContent)?.trim() ?? "";
        const here = () => find(`.story :is(.tile, .name, .quiet, .list a)[href="${href}"], .panel:target a[href="${href}"]:not(.back, .onward)`) ?? near(find(`.panel:target .onward[href="${href}"]`));
        let link = top ?? here();
        const work = link ? null : menu("#work");
        if (work) {
          await press(work, chat.steps.click(work.textContent?.trim() ?? ""));
          await wait(250); // long enough to see where they are
          link = here();
        }
        if (link) await press(link, top ? chat.steps.click(name) : chat.steps.open(name));
        else location.hash = href;
      }
      const page = panel();
      if (!page) return;
      arrive();
      const parts = [...page.querySelectorAll<HTMLElement>(".notes > div, .points li, .what, .result, dl:not(.notes) > div, .emails li")].filter(seen).map((el) => ({ slug: "", text: el.textContent, el }));
      const part = closest(goal.hint, parts)[0]?.el ?? (href === "#contact" ? parts[0]?.el : undefined) ?? page.querySelector<HTMLElement>(".lead, .what");
      if (!part) return;
      if (goal.tour) {
        // what it is, the photo, then his part, which stays lit
        const what = [...page.querySelectorAll<HTMLElement>(".what, .lead")].find(seen);
        const mine = parts.find(({ el }) => el.querySelector("dt")?.textContent === "my part")?.el ?? part;
        if (what && what !== mine) {
          await show(what);
          await wait(LOOK);
        }
        const photo = [...page.querySelectorAll<HTMLElement>(".view:not([data-full])")].filter(seen).at(-1);
        if (photo) {
          await show(photo.closest<HTMLElement>("figure") ?? photo);
          await press(photo, chat.steps.photo);
          await wait(LOOK * 0.8);
        }
        await show(mine);
        const label = mine.querySelector("dt")?.textContent;
        if (label) step(chat.steps.read(label));
        await wait(900);
        return;
      }
      await show(part);
      const label = part.querySelector("dt")?.textContent;
      if (label) step(chat.steps.read(label));
      else if (goal.going) step(chat.steps.found);
      await wait(900);
      return;
    }
    if (at === "home") {
      const home = panel() ? find('.tabs a[href="#"], h1 a[href="#"]') : null;
      if (home) await press(home, chat.steps.home);
      scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
      arrive();
      return;
    }
    const spot = at ? document.querySelector<HTMLElement>(`[data-kind="${at}"]`) : null;
    if (!spot) return;
    const left = Boolean(panel());
    if (left) {
      const home = find('.tabs a[href="#"], h1 a[href="#"]');
      if (home) await press(home, chat.steps.home);
    }
    if (at === "hoop") {
      arrive(); // the hoop has to be there before he can shoot
      const ball = spot.querySelector<HTMLElement>("button");
      if (ball) await press(ball, chat.steps.shoot);
      await wait(900);
      return;
    }
    const more = goal.unfold ? find(`[data-kind="${at}"] details:not([open]) summary`) : null; // on a phone the list is already there
    if (more && left) {
      // that was his click already, so the list opens as he gets there
      await go(more);
      more.click();
      step(chat.steps.more(at ?? ""));
      arrive();
    } else if (more) {
      await press(more, chat.steps.more(at ?? ""));
      arrive();
    }
    else {
      await go([...spot.querySelectorAll("a, button")].find(seen) ?? spot);
      arrive();
      light(spot);
      step(chat.steps.read(at ?? ""));
    }
    await wait(900);
  } finally {
    delete hand.dataset.on;
    delete hand.dataset.press;
  }
}
