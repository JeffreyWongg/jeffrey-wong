// What lil jeff says to the questions people are likely to ask. Runs with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answer, both, closest, plain, quoted, route } from "../app/lib/answer.ts";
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
  ["what is stock defender?", /ai lawyers/i],
  ["what's sinatra?", /hum a tune/i],
  ["what's uncle?", /70/i],
  ["tell me about 4ward", /four ai agents/i],
  ["can you hoop?", /basketball/i],
  ["are you good at chess?", /chess\.com/i],
  ["do you speak french?", /cantonese/i],
  ["why should i care, as a recruiter with thirty seconds?", /the short version/i],
  ["give me the short version", /the short version/i],
  ["would you relocate?", /open to relocating/i],
  ["do you do remote work?", /working remotely/i],
  ["are you willing to move for work?", /open to relocating/i],
  // Jeffrey answered these himself on 2026-12-28
  ["do you need sponsorship?", /canadian citizen/i],
  ["do you need a visa to work in the us?", /help with a work visa/i],
  ["can you work in canada?", /canadian citizen/i],
  ["what does your boss say?", /eat my words/i],
  ["do you have any references?", /eat my words/i],
  ["when can you start?", /anytime/i],
  ["are you free next summer?", /summer 2027/i],
  ["would you relocate, and what's your gpa?", /open to relocating/i],
];
for (const [question, expected] of cases) test(question, () => assert.match(say(question) ?? "(no answer)", expected));

// From a review of the live chat on 2026-12-28, and other ways of asking the same things.
const written = [
  ["what kind of roles are you looking for?", /summer 2027/i],
  ["what roles are you interested in?", /summer 2027/i],
  ["what kind of work are you looking for", /summer 2027/i],
  ["show me your awards", /four so far/i],
  ["what awards do you have", /four so far.*scholarships/i],
  ["what's this site built with?", /next\.js/i],
  ["how did you make this website", /next\.js/i],
  ["have you used kubernetes?", /isn't on my resume/i],
  ["do you know k8s", /isn't on my resume/i],
  ["do you know docker", /docker and aws, yeah/i],
  ["play music", /press music/i],
  ["can you play some music", /press music/i],
  ["take me to the contact page", /email is easiest/i],
  ["can you take me to your about page", /school, scholarships/i],
  ["open the work page please", /all eight projects/i],
  ["take me to your resume", /one page/i],
  ["is stock defender's code public?", /don't link to its code/i],
  ["what is chud go?", /catch your friends/i],
  ["did you win hack the 6ix?", /isn't on my wins list/i],
  ["how accurate is aortic?", /0\.97 precision/i],
  ["how accurate is the artery finder?", /0\.97 precision/i],
  ["does the aortic project work on real patients?", /not accuracy on patients/i],
  ["which projects did you build alone?", /underground is all mine/i],
  ["did you build any of these by yourself?", /underground is all mine/i],
  ["how did you fine-tune the model in uncle?", /1,400 generated examples/i],
  ["are you still on the formula racing team?", /not anymore/i],
  ["do you know rust?", /backend is rust/i],
];
for (const [question, expected] of written)
  test(`written answer: ${question}`, () => {
    const { topic, scripted } = route(question, chat.topics);
    assert.equal(tour(question), null);
    assert.ok(scripted, "went to the AI");
    assert.match(topic.say, expected);
  });

test("two questions in one, and comparisons, go to the AI", () => {
  for (const question of ["what did you do on uncle, and why should i hire you?", "have you used kubernetes, and what's your gpa?", "compare uncle and aortic", "uncle vs sinatra", "how did you fine-tune the model in uncle, and how much data did you use?", "who did you build it with, and what was hard about it?", "can you start in january, and what's your hourly rate?", "what's uncle? do you know rust?"]) {
    assert.equal(route(question, chat.topics).scripted, false, question);
    assert.equal(tour(question), null, question);
  }
  for (const question of ["what's uncle and sinatra?", "tell me about yourself and your projects", "what do you do?"]) assert.equal(route(question, chat.topics).two, false, question);
});

test("two questions that both have a written answer get both", () => {
  const pair = (question) => both(question, chat.topics)?.say ?? "";
  assert.match(pair("have you used kubernetes, and what's your gpa?"), /isn't on my resume.*don't really put grades/i);
  assert.match(pair("what did you do on uncle, and why should i hire you?"), /live voice part.*i build things/i);
  assert.match(pair("what's uncle? do you know rust?"), /quest headset.*backend is rust/i);
  for (const question of ["who did you build it with, and what was hard about it?", "what's uncle, and what was hard about it?", "can you start in january, and what's your hourly rate?", "how did you fine-tune the model in uncle, and how much data did you use?", "compare uncle and aortic"]) assert.equal(both(question, chat.topics), null, question);
});

test("a question he can't place doesn't get a loosely related answer", () => assert.equal(route("how was it working at google last summer?", chat.topics).backup, false));

test("each stop on a tour of his jobs is about that job", () => {
  for (const { name, topic } of tour("walk me through your work experience")) assert.doesNotMatch(topic.say, /lil jeff/, name);
});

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

test("he takes people round the pages they mean, however they ask", () => {
  const asked = {
    "8": [
        "guide me through all the projects",
        "can you guide me through all the projects?",
        "guide me thru every project",
        "guide me through each project",
        "i wanna see all your projects",
        "show me all 8 projects",
        "give me a tour of all the projects one by one",
        "whats all your projects",
        "what are your projects",
        "what projects do you have",
        "what have you built",
        "projects",
        "your projects",
        "explain your projects to me",
        "go through all the projects",
        "can u go thru ur projects",
        "show me the rest",
        "show me more projects",
        "guide me through all the porjects",
        "giude me trhough al the projets"
    ],
    "3": [
        "give me 3 projects and guid eme through thme",
        "top 3 projects",
        "best projects",
        "your 3 best projects",
        "show me a few projects"
    ],
    "4": [
        "walk me through your work experience",
        "walk me through all your jobs",
        "where have you worked",
        "what jobs have you had",
        "walk me through your work",
        "guide me through the first 4 projects"
    ],
    "12": [
        "show me everything",
        "guide me through your whole site",
        "show me your jobs and projects"
    ],
    "1": [
        "show me another project",
        "random project"
    ]
};
  for (const [stops, questions] of Object.entries(asked)) for (const question of questions) assert.equal(tour(question)?.length, Number(stops), question);
  for (const question of [chat.tour, ...["take me on a tour of the site", "i'd like a tour", "start the tour", "where do i start", "what should i look at first"]]) assert.deepEqual(tour(question)?.map((stop) => stop.topic.link.href.slice(1)), ["futurify", "uncle", "aortic-branch-detection", "contact"], question);
  const which = {"guide me through uncle and sinatra": ["uncle", "sinatra"], "show me the projects that won": ["uncle", "aortic-branch-detection"], "which projects use react": ["sinatra", "underground"], "show me your hardware projects": ["fpga-stock-market"]};
  for (const [question, slugs] of Object.entries(which)) assert.deepEqual(tour(question)?.map((stop) => stop.topic.link.href.slice(1)), slugs, question);
  assert.equal(plan("show me more projects", chat.topics, projects, experience, ["uncle", "sinatra"]).length, projects.length - 2);
});

test("he doesn't take other questions for a tour", () => {
  for (const topic of chat.topics) if (topic.ask) assert.equal(tour(topic.ask), null, topic.ask);
  for (const [question] of cases) assert.equal(tour(question), null, question);
  for (const question of ["how many projects do you have", "give me 3 projects you regret", "which project is the hardest", "whats your favourite project", "did you do these projects alone", "what did you learn from your projects", "compare uncle and sinatra", "are your projects open source", "do you work well in a team", "where do you work", "do you want to work in the us", "are you open to work", "give me 3 reasons to hire you", "what are you working on now", "how does uncle work", "who made this site", "what's your experience with python", "is this your first internship", "show me your resume", "do you like your work", "write me 3 apps", "what do you want to work on", "next", ""]) assert.equal(tour(question), null, question);
});

test("every project and job has a line for the tour", () => {
  for (const { slug } of [...projects, ...experience]) assert.ok(chat.topics.some((topic) => topic.link?.href === `#${slug}`), slug);
  for (const word of ["next", "Yes please", "keep going!", "ok", "skip", "next one"]) assert.equal(onward(word), 1, word);
  for (const word of ["back", "go back", "previous one"]) assert.equal(onward(word), -1, word);
  for (const word of ["what's next for you?", "no", "yes but what's uncle?"]) assert.ok(!onward(word), word);
});

test("an AI answer can skip sentences when it quotes, but not change one", () => {
  const known = plain("Uncle, Nov 2026. A Quest app. A team project. I built the voice loop. Tools: Node.js, Python");
  for (const quote of ["I built the voice loop", "Uncle, Nov 2026. A Quest app. ... I built the voice loop.", "A Quest app. Tools: Node.js, Python"]) assert.ok(quoted(quote, known), quote);
  for (const quote of ["I built the whole app", "A Quest app. I built the 3D head.", "I built the voice loop in Python", "I built the voice loo", "", "..."]) assert.ok(!quoted(quote, known), quote);
});
