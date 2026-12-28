// What lil jeff says to the questions people are likely to ask. Runs with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answer, closest, plain, quoted } from "../app/lib/answer.ts";
import { chat, entries, experience, projects } from "../app/lib/content.ts";
import { onward, tour as plan } from "../app/lib/tour.ts";

const tour = (question) => plan(question, chat.topics, projects, experience);
const say = (question) => answer(question, chat.topics)?.say ?? null;

const cases = [
  ["what do you do?", /futurify/i],
  ["tell me about yourself", /computer engineering/i],
  ["what do you do at futurify?", /7 backend modules/i],
  ["tell me about your job", /7 backend modules/i],
  ["what did you do at ontario tech?", /pipeline/i],
  ["tell me about the drone paper", /co-wrote/i],
  ["what are your grades?", /don't really put grades/i],
  ["what's your gpa?", /don't really put grades/i],
  ["what's your best project?", /uncle is up there/i],
  ["do you know python?", /ship with python/i],
  ["are you a robot?", /chatbot version/i],
  ["am i talking to a real person or an ai?", /chatbot version/i],
  ["what's with the basketball button?", /important engineering/i],
  ["are you looking for internships?", /summer 2027/i],
  ["who are you?", /computer engineering/i],
  ["what was the hardest part of building uncle's voice loop?", /quest headset/i],
  ["did you win anything for polymolt?", /prediction market/i],
  ["what's hack the 6ix?", /largest summer hackathon/i],
  ["what's jamhacks?", /high school hackathon/i],
  ["do you know ai?", /polymolt/i],
  ["have you used llms?", /polymolt/i],
  ["do you know aws?", /fargate/i],
  ["have you worked with docker?", /fargate/i],
  ["do you do frontend or backend?", /both ends/i],
  ["do you use python?", /python/i],
  ["do you know react?", /react/i],
  ["when do you graduate?", /2030/i],
  ["what year are you in?", /2030/i],
  ["where are you based?", /toronto/i],
  ["what are you looking for?", /summer 2027/i],
  ["can i see your resume?", /one page/i],
  ["do you have a cv", /one page/i],
  ["what's your email?", /email/i],
  ["how do i contact you?", /email/i],
  ["what's your phone number?", /off the site/i],
  ["linkedin?", /connect/i],
  ["show me your code", /github/i],
  ["how was this website built?", /next\.js/i],
  ["what music is this?", /lo-fi/i],
  ["what do you do for fun?", /basketball/i],
  ["i want to hire you", /summer 2027/i],
  ["we have a job opening", /summer 2027/i],
  ["what kind of role do you want?", /summer 2027/i],
  ["why should we hire you?", /artery detector/i],
  ["can we schedule a call?", /email/i],
  ["help", /ask me/i],
  ["are you a bot?", /chatbot version/i],
  ["who is lil jeff?", /chatbot version/i],
  ["is this the real jeffrey?", /chatbot version/i],
  ["did you win anything?", /four so far/i],
  ["what is stock defender?", /four so far/i],
  ["what's sinatra?", /hum a tune/i],
  ["what's uncle?", /70/i],
  ["tell me about 4ward", /four ai agents/i],
  ["can you hoop?", /basketball/i],
  ["are you good at chess?", /chess\.com/i],
  ["do you speak french?", /cantonese/i],
  ["why should i care, as a recruiter with thirty seconds?", /the short version/i],
  ["give me the short version", /the short version/i],
  ["would you relocate?", /toronto now/i],
  // Jeffrey answered these himself on 2026-12-28
  ["do you need sponsorship?", /canadian citizen/i],
  ["do you need a visa to work in the us?", /help with a work visa/i],
  ["can you work in canada?", /canadian citizen/i],
  ["what does your boss say?", /eat my words/i],
  ["do you have any references?", /eat my words/i],
  ["when can you start?", /anytime/i],
  ["are you free next summer?", /summer 2027/i],
  ["would you relocate, and what's your gpa?", /moving, remote work or grades/i],
];
for (const [question, expected] of cases) test(question, () => assert.match(say(question) ?? "(no answer)", expected));

// These have no answer on the site, so the script must stay quiet instead of guessing.
for (const question of ["what's your salary expectation?", "how tall are you?", "what year is it?", "how old are you?", "what's a forward deployed engineer?", "asdf"])
  test(`stays quiet: ${question}`, () => assert.equal(say(question), null));

test("every example question finds its own answer", () => {
  for (const topic of chat.topics) if (topic.ask) assert.equal(answer(topic.ask, chat.topics), topic, topic.ask);
});

// The voice guide, kept honest: how he types, and nothing he would never say.
test("answers sound like him", () => {
  for (const { say } of [...chat.topics, { say: chat.hello }, ...chat.lost.map((say) => ({ say }))]) {
    assert.match(say, /^[A-Z]/, say);
    assert.ok((say.match(/!/g) ?? []).length <= 1, say);
    assert.ok(say.split(/\s+/).length <= 50, say);
    assert.doesNotMatch(say, /\u2014|as an ai|leverag|passionate|synerg|delve|furthermore|demo/i, say);
    assert.doesNotMatch(say, /\bi\b/, say);
  }
});

test("a question brings along the facts it is about", () => {
  const sources = [...entries].map((e) => ({ slug: e.slug, text: `${e.name} ${e.description} ${(e.notes ?? []).map((n) => n.text).join(" ")} ${(e.points ?? []).join(" ")}` }));
  const top = (q) => closest(q, sources).map((s) => s.slug);
  assert.ok(top("what was the hardest part of building the voice loop?").includes("uncle"));
  assert.ok(top("how did you test the artery finder?").includes("aortic-branch-detection"));
  assert.ok(top("tell me about the verilog display").includes("fpga-stock-market"));
  assert.deepEqual(top("hi there"), []);
});

test("he gives a tour when someone asks for a few projects or jobs, typos and all", () => {
  const tours = [
    ["give me 3 projects and guid eme through thme", 3],
    ["give me 3 projects and guide me through them", 3],
    ["show me your projects", 3],
    ["can you walk me thru 2 of your best projects?", 2],
    ["take me through all your projcts", projects.length],
    ["pick five projects", 5],
    ["give me a tour", 3],
    ["show me around", 3],
    ["walk me through your jobs", 3],
    ["guide me through your experience please", 3],
  ];
  for (const [question, stops] of tours) assert.equal(tour(question)?.length, stops, question);
  assert.equal(tour("give me 3 projects")[0].topic.link.href, `#${projects[0].slug}`);
  assert.equal(tour("walk me through your jobs")[0].topic.link.href, `#${experience[0].slug}`);
});

test("he doesn't take other questions for a tour", () => {
  for (const [question] of cases) assert.equal(tour(question), null, question);
  for (const topic of chat.topics) if (topic.ask) assert.equal(tour(topic.ask), null, topic.ask);
  for (const question of ["show me projects that use rust", "give me 3 projects you regret", "what's your best project?", "tell me about your job", "show me your resume", "give me 3 reasons to hire you", "write me 3 apps", "next", ""]) assert.equal(tour(question), null, question);
});

test("every project and job has a line for the tour", () => {
  for (const { slug } of [...projects, ...experience]) assert.ok(chat.topics.some((topic) => topic.link?.href === `#${slug}`), slug);
  for (const word of ["next", "Yes please", "keep going!", "ok"]) assert.ok(onward(word), word);
  for (const word of ["what's next for you?", "no", "yes but what's uncle?"]) assert.ok(!onward(word), word);
});

test("an AI answer can skip sentences when it quotes, but not change one", () => {
  const known = plain("Uncle, Nov 2026. A Quest app. A team project. I built the voice loop. Tools: Node.js, Python");
  for (const quote of ["I built the voice loop", "Uncle, Nov 2026. A Quest app. ... I built the voice loop.", "A Quest app. Tools: Node.js, Python"]) assert.ok(quoted(quote, known), quote);
  for (const quote of ["I built the whole app", "A Quest app. I built the 3D head.", "I built the voice loop in Python", "I built the voice loo", "", "..."]) assert.ok(!quoted(quote, known), quote);
});
