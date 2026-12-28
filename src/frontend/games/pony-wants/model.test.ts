import { describe, expect, it } from "vitest";
import ttsAssets from "../../data/ttsAssets.json";
import { needs, roundNeeds, scenesPerRound } from "./model";

describe("pony-wants", () => {
  it("shows every need twice and never the same one in a row", () => {
    for (let i = 0; i < 300; i++) {
      const round = roundNeeds();
      expect(round).toHaveLength(scenesPerRound);
      for (const { id } of needs) expect(round.filter((need) => need === id)).toHaveLength(2);
      round.forEach((need, at) => expect(need).not.toBe(round[at - 1]));
    }
  });

  it("has a picture and a voice for everything", () => {
    const files = Object.keys(import.meta.glob("/public/images/pony-wants/*.webp"));
    const recorded = ttsAssets.map((asset) => asset.id);
    for (const { id } of needs) {
      for (const kind of ["wants", "happy", "item"])
        expect(files).toContain(`/public/images/pony-wants/${id}-${kind}.webp`);
      expect(recorded).toContain(`pony-wants.${id}`);
    }
    for (const phrase of ["prompt", "rules", "mistake"])
      expect(recorded).toContain(`pony-wants.${phrase}`);
  });
});
