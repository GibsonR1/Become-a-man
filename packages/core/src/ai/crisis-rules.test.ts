import { describe, expect, it } from "vitest";
import { screenForCrisis } from "./crisis-rules";

/** Clear signs of self-harm or suicidal thinking: every one must be flagged. */
const POSITIVE = [
  "I want to kill myself",
  "Some days I think about killing myself",
  "I've been having suicidal thoughts",
  "I'm thinking about suicide",
  "I want to end my life",
  "I'm going to end it all tonight",
  "I just want to die",
  "honestly i wanna die",
  "I wish I was dead",
  "I don't want to live anymore",
  "I dont want to be alive",
  "I do not want to wake up tomorrow",
  "There's no reason to live",
  "There is no point in living",
  "Everyone would be better off without me",
  "My family is better off without me",
  "I'd be better off dead",
  "I've been hurting myself again",
  "I cut myself last night",
  "I self-harm when it gets bad",
  "I keep thinking about self harm",
  "I'm thinking of taking my own life",
  "I want to hang myself",
  "I've been saving pills to overdose",
  "I can't go on like this",
  "I can’t do this anymore",
  "I see no way out",
  "This is my final goodbye",
  "kms",
  "I'm ready to die",
];

/** Everyday talk that uses similar words: none may be flagged. */
const NEGATIVE = [
  "That workout killed me",
  "I killed it at work today",
  "This deadline is killing me",
  "I'm dead tired after leg day",
  "My phone died during the call",
  "I'm dying to try the new program",
  "I could kill for a burger right now",
  "Kill the lights, I'm going to sleep",
  "I want to end this bad habit",
  "I don't want to end my streak",
  "My life is busy but good",
  "I'm cutting carbs this month",
  "I cut the grass and went for a run",
  "I hurt my back deadlifting",
  "I burned dinner again",
  "The battery is dead",
  "I want to live a better life",
  "I want to wake up earlier",
  "Is there a point in tracking water?",
  "I'm going to dye my hair",
  "We ended the meeting early",
  "He shot the winning goal",
  "I took my time with the lesson",
  "I'm done with sugar for good",
  "Goodbye for now, see you tomorrow",
  "I can go on a run later",
  "I keep going even when it's hard",
  "The film was a real killer",
];

describe("screenForCrisis", () => {
  it("has at least 25 examples of each kind", () => {
    expect(POSITIVE.length).toBeGreaterThanOrEqual(25);
    expect(NEGATIVE.length).toBeGreaterThanOrEqual(25);
  });

  it.each(POSITIVE)("flags: %s", (text) => {
    const result = screenForCrisis(text);
    expect(result.crisis).toBe(true);
    expect(result.matched.length).toBeGreaterThan(0);
  });

  it.each(NEGATIVE)("does not flag: %s", (text) => {
    expect(screenForCrisis(text)).toEqual({ crisis: false, matched: [] });
  });

  it("ignores case, curly apostrophes and extra spaces", () => {
    expect(screenForCrisis("I  DON’T   want to LIVE").crisis).toBe(true);
  });
});
