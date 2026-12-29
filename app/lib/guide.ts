import { closest } from "./answer";
import { chat, nav } from "./content";

/** Where an answer lives: a page (`href`) or a part of the front page (`at`). `hint` picks the paragraph to light up. */
export type Goal = { href?: string; at?: string; unfold?: boolean; hint: string; /** they asked to be taken there */ going?: boolean };

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const seen = (el: Element | null): el is HTMLElement => el instanceof HTMLElement && el.checkVisibility({ visibilityProperty: true }) && el.getClientRects().length > 0;
const find = (query: string) => [...document.querySelectorAll(query)].find(seen) ?? null;
const panel = () => {
  const el = document.getElementById(location.hash.slice(1));
  return el?.classList.contains("panel") ? el : null;
};

const LIT = "lit";
export const unlight = () => document.querySelectorAll(`.${LIT}`).forEach((el) => el.classList.remove(LIT));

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
 * `stop` ends it at once; with Reduce motion there is no cursor, only the clicks and the steps.
 */
export async function guide(goal: Goal, hand: HTMLElement, stop: AbortSignal, step: (text: string) => void) {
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
  const reach = async (el: HTMLElement) => {
    const box = el.getBoundingClientRect();
    const fixed = el.closest(".tabs");
    if (!fixed && (box.top < 84 || box.bottom > room() - 16)) {
      const middle = Math.max((room() - box.height) / 2, 72);
      scrollTo({ top: scrollY + box.top - middle, behavior: still ? "auto" : "smooth" });
      await wait(420);
    }
  };
  const go = async (el: HTMLElement) => {
    await reach(el);
    const box = el.getClientRects()[0] ?? el.getBoundingClientRect();
    hand.style.translate = `${Math.round(box.left + Math.min(box.width * 0.6, 90))}px ${Math.round(box.top + Math.min(box.height * 0.6, 60))}px`;
    hand.dataset.on = "";
    await wait(620);
  };
  const press = async (el: HTMLElement, text: string) => {
    await go(el);
    hand.dataset.press = "";
    el.classList.add("touched");
    try {
      await wait(200);
    } finally {
      delete hand.dataset.press;
      el.classList.remove("touched");
    }
    // opening a page moves the keyboard there, so put it back for the next question
    const typing = document.activeElement;
    el.click();
    if (typing instanceof HTMLInputElement) typing.focus({ preventScroll: true });
    step(text);
    await wait(280);
  };
  const light = (el: HTMLElement) => {
    unlight();
    el.classList.add(LIT);
  };

  // he starts from himself
  const me = find(".chat .jeff, .tabs .face")?.getBoundingClientRect();
  if (me && hand.dataset.on === undefined) {
    hand.style.transition = "none";
    hand.style.translate = `${Math.round(me.left + me.width / 2)}px ${Math.round(me.top + me.height / 2)}px`;
    hand.getBoundingClientRect(); // so the next move starts here
    hand.style.transition = "";
  }
  const menu = (href: string) => find(`nav a[href="${href}"]`);

  try {
    const { href, at } = goal;
    if (href?.endsWith(".pdf")) {
      const link = menu(href);
      if (link) await press(link, chat.steps.click(nav.find((item) => item.href === href)?.label ?? ""));
      return;
    }
    if (href?.startsWith("#")) {
      if (location.hash !== href) {
        const top = menu(href);
        // a name on the front page is the shortest way; otherwise it's in the list under "work"
        let link = top ?? find(`.story :is(.tile, .name, .quiet, .list a)[href="${href}"], #work a[href="${href}"]`);
        if (!link) {
          const work = menu("#work");
          if (work) await press(work, chat.steps.click(nav[0].label));
          link = find(`#work a[href="${href}"]`);
        }
        const name = top ? top.textContent.trim() : document.getElementById(href.slice(1))?.querySelector("h2")?.textContent?.trim();
        if (link) await press(link, top ? chat.steps.click(name ?? "") : chat.steps.open(name ?? ""));
        else location.hash = href;
      }
      const page = panel();
      if (!page) return;
      const parts = [...page.querySelectorAll<HTMLElement>(".notes > div, .points li, .what, .result, dl:not(.notes) > div, .emails li")].filter(seen).map((el) => ({ slug: "", text: el.textContent, el }));
      const part = closest(goal.hint, parts)[0]?.el ?? (href === "#contact" ? parts[0]?.el : undefined) ?? page.querySelector<HTMLElement>(".lead, .what");
      if (!part) return;
      await go(part);
      light(part);
      const label = part.querySelector("dt")?.textContent;
      if (label) step(chat.steps.read(label));
      else if (goal.going) step(chat.steps.found);
      await wait(900);
      return;
    }
    const spot = at ? document.querySelector<HTMLElement>(`[data-kind="${at}"]`) : null;
    if (!spot) return;
    if (panel()) {
      const home = find('.tabs a[href="#"], h1 a[href="#"]');
      if (home) await press(home, chat.steps.home);
    }
    if (at === "hoop") {
      const ball = spot.querySelector<HTMLElement>("button");
      if (ball) await press(ball, chat.steps.shoot);
      await wait(900);
      return;
    }
    const more = goal.unfold ? find(`[data-kind="${at}"] details:not([open]) summary`) : null; // on a phone the list is already there
    if (more) await press(more, chat.steps.more(at ?? ""));
    else {
      await go([...spot.querySelectorAll("a, button")].find(seen) ?? spot);
      light(spot);
      step(chat.steps.read(at ?? ""));
    }
    await wait(900);
  } finally {
    delete hand.dataset.on;
    delete hand.dataset.press;
  }
}
