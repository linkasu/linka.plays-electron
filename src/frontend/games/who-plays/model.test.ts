import { describe, expect, it } from "vitest";
import ttsAssets from "../../data/ttsAssets.json";
import {
  allInstrumentNames,
  choiceCount,
  createWhoPlaysRound,
  instrumentAssetId,
  whoPlaysRounds,
  type WhoPlaysRound,
} from "./model";

function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

describe("who plays", () => {
  it("shows 2 ponies in the first four rounds, then 3, always with the one that plays", () => {
    for (let seed = 1; seed < 40; seed++) {
      const random = seeded(seed);
      let previous: WhoPlaysRound | undefined;
      for (let i = 0; i < whoPlaysRounds; i++) {
        const round = createWhoPlaysRound(i, previous, random);
        expect(round.choices).toHaveLength(choiceCount(i));
        expect(round.choices).toContain(round.target);
        expect(new Set(round.choices).size).toBe(round.choices.length);
        // Different instruments on screen, and the same sound is not asked twice in a row.
        const names = round.choices.map((r) => round.style.instruments[r]);
        expect(new Set(names).size).toBe(names.length);
        if (previous) {
          expect(round.style.id).not.toBe(previous.style.id);
          expect(round.target).not.toBe(previous.target);
        }
        previous = round;
      }
    }
    expect(choiceCount(3)).toBe(2);
    expect(choiceCount(4)).toBe(3);
  });

  it("never asks the two rock guitars or the double bass with the cello together", () => {
    for (let seed = 1; seed < 400; seed++) {
      const round = createWhoPlaysRound(5, undefined, seeded(seed));
      const has = (a: string, b: string) =>
        round.choices.includes(a as never) && round.choices.includes(b as never);
      if (round.style.id === "rock") expect(has("chords", "lead")).toBe(false);
      if (round.style.id === "classic") expect(has("bass", "keys")).toBe(false);
    }
  });

  it("has the task, the retry and a voiced name for every instrument", () => {
    const ids = new Set(ttsAssets.map((a) => a.id));
    expect(ids.has("who-plays.prompt")).toBe(true);
    expect(ids.has("who-plays.mistake")).toBe(true);
    for (const name of allInstrumentNames())
      expect(ids.has(instrumentAssetId(name)), name).toBe(true);
  });
});
