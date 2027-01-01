// Buttons to watch the way in again and again. Only in `npm run dev`, never on the live site; it goes away before this ships.
export type Bench = { from?: number; rate?: number; at?: number; each?: number; late?: boolean };

export function review() {
  document.querySelector(".review")?.remove();
  const box = document.createElement("div");
  box.className = "review";
  box.style.cssText = "position:fixed;z-index:9;left:12px;bottom:12px;display:grid;gap:8px;padding:10px 12px;background:#000;color:#f1e8d8;border:1px solid #b0a290;font:13px/1.4 monospace";
  // a press in here isn't a press on the page
  for (const name of ["pointerdown", "keydown", "wheel", "touchmove"]) box.addEventListener(name, (e) => e.stopPropagation());
  const row = () => {
    const made = document.createElement("div");
    made.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap";
    box.append(made);
    return made;
  };
  const state = { slow: false, half: true, late: false, loop: false };
  let last: Bench = {};
  let timer = 0;
  const play = (bench: Bench) => {
    clearTimeout(timer);
    last = bench;
    dispatchEvent(new CustomEvent("replay", { detail: { ...bench, rate: (bench.rate ?? 1) * (state.slow ? 0.25 : 1), each: state.half ? 1 / 30 : 0, late: state.late } }));
  };
  const button = (into: HTMLElement, text: string, press: () => void) => {
    const one = document.createElement("button");
    one.textContent = text;
    one.style.cssText = "padding:6px 10px;border:1px solid #b0a290;background:none;color:inherit";
    one.onclick = press;
    into.append(one);
    return one;
  };
  const tick = (into: HTMLElement, text: string, key: keyof typeof state) => {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = state[key];
    input.onchange = () => void (state[key] = input.checked);
    label.append(input, ` ${text}`);
    into.append(label);
  };
  const [first, second, third] = [row(), row(), row()];
  button(first, "play all", () => play({}));
  button(first, "slower still", () => play({ rate: 0.8 }));
  button(first, "as it was", () => play({ rate: 4 / 3 }));
  button(first, "play 1.4 to the end", () => play({ from: 1.4 }));
  button(first, "hide", () => box.remove()).title = "reload to get it back";
  tick(second, "quarter speed", "slow");
  tick(second, "loop", "loop");
  tick(second, "30 frames a second", "half");
  tick(second, "pictures and words start later", "late");
  const slide = document.createElement("input");
  Object.assign(slide, { type: "range", min: "0", max: "3.29", step: "0.01", value: "0" });
  slide.style.width = "240px";
  const time = document.createElement("span");
  time.textContent = "drag to stop at a moment";
  third.append(slide, time);
  const held: Bench = {};
  slide.oninput = () => {
    held.at = Number(slide.value);
    time.textContent = `${held.at.toFixed(2)} s`;
    clearTimeout(timer);
    if (document.documentElement.dataset.bench !== "held") dispatchEvent(new CustomEvent("replay", { detail: held }));
  };
  addEventListener("introend", () => {
    clearTimeout(timer);
    if (state.loop && box.isConnected) timer = window.setTimeout(() => play(last), 1000);
  });
  document.body.append(box);
}
