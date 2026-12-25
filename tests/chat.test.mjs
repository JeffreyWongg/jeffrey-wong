// What mini Jeffrey says to the questions people are likely to ask. Runs with `npm test`.
import assert from "node:assert/strict";
import { test } from "node:test";
import { answer } from "../app/lib/answer.ts";
import { chat } from "../app/lib/content.ts";

const say = (question) => answer(question, chat.topics)?.say ?? null;

const cases = [
  ["what do you do?", /computer engineering/],
  ["tell me about yourself", /computer engineering/],
  ["what do you do at futurify?", /7 backend modules/],
  ["tell me about your job", /7 backend modules/],
  ["what did you do at ontario tech?", /pipeline/],
  ["tell me about the drone paper", /co-wrote/],
  ["what's hack the 6ix?", /largest summer hackathon/],
  ["what's jamhacks?", /high school hackathon/],
  ["do you know ai?", /polymolt/],
  ["have you used llms?", /polymolt/],
  ["do you know aws?", /fargate/],
  ["have you worked with docker?", /fargate/],
  ["do you do frontend or backend?", /both ends/],
  ["do you use python?", /python/],
  ["do you know react?", /react/],
  ["when do you graduate?", /2030/],
  ["what year are you in?", /2030/],
  ["where are you based?", /^toronto$/],
  ["what are you looking for?", /summer 2027/],
  ["can i see your resume?", /one page/],
  ["do you have a cv", /one page/],
  ["what's your email?", /email/],
  ["how do i contact you?", /email/],
  ["what's your phone number?", /off the site/],
  ["linkedin?", /connect/],
  ["show me your code", /github/],
  ["how was this website built?", /next\.js/],
  ["what music is this?", /lo-fi/],
  ["what do you do for fun?", /basketball/],
  ["i want to hire you", /summer 2027/],
  ["we have a job opening", /summer 2027/],
  ["what kind of role do you want?", /summer 2027/],
  ["why should we hire you?", /artery detector/],
  ["can we schedule a call?", /email/],
  ["help", /ask me/],
  ["are you a bot?", /automated/],
  ["is this the real jeffrey?", /automated/],
  ["did you win anything?", /four so far/],
  ["what is stock defender?", /four so far/],
  ["what's sinatra?", /hum a tune/],
  ["what's uncle?", /70/],
  ["tell me about 4ward", /four ai agents/],
  ["can you hoop?", /basketball/],
  ["are you good at chess?", /chess\.com/],
  ["do you speak french?", /cantonese/],
];
for (const [question, expected] of cases) test(question, () => assert.match(say(question) ?? "(no answer)", expected));

// These have no answer on the site, so the script must stay quiet instead of guessing.
for (const question of ["what's your gpa?", "do you need sponsorship?", "what's your salary expectation?", "how tall are you?", "what year is it?", "how old are you?", "what's a forward deployed engineer?", "asdf"])
  test(`stays quiet: ${question}`, () => assert.equal(say(question), null));

test("every example question finds its own answer", () => {
  for (const topic of chat.topics) if (topic.ask) assert.equal(answer(topic.ask, chat.topics), topic, topic.ask);
});
