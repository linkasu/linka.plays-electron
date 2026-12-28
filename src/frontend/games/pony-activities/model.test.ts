import { describe, expect, it } from "vitest";
import {
  canAddToCombo,
  canSelect,
  danceRoundLength,
  moveMs,
  moves,
  pairs,
  parseDanceMode,
  poseTimeline,
  teeth,
  visibleItems,
} from "./model";

describe("pony activities", () => {
  it("allows repeated moves but never activates the pony", () => {
    for (const id of moves) {
      expect(canSelect("pony-dance", [id], id)).toBe(true);
      expect(canSelect("pony-dance", Array(8).fill(id), id)).toBe(false);
    }
    expect(canSelect("pony-dance", [], "pony")).toBe(false);
  });
  it("keeps all six teeth in place and disables cleaned teeth", () => {
    const done: string[] = [];
    expect(teeth).toHaveLength(6);
    for (const id of [...teeth].reverse()) {
      expect(canSelect("brush-teeth", done, id)).toBe(true);
      done.push(id);
      expect(canSelect("brush-teeth", done, id)).toBe(false);
      expect(visibleItems("brush-teeth", done)).toEqual(teeth);
    }
  });
  it.each([true, false])("requires both foods before advancing, reversed=%s", (reverse) => {
    const done: string[] = [];
    expect(pairs).toEqual([
      ["apple", "carrot"],
      ["hay", "bread"],
      ["sugar", "cookie"],
    ]);
    expect(canSelect("feed-pony", done, "hay")).toBe(false);
    for (const pair of pairs) {
      for (const id of reverse ? [...pair].reverse() : pair) {
        expect(visibleItems("feed-pony", done)).toEqual(pair);
        expect(canSelect("feed-pony", done, id)).toBe(true);
        done.push(id);
        expect(canSelect("feed-pony", done, id)).toBe(false);
      }
    }
    expect(visibleItems("feed-pony", done)).toEqual([]);
  });
  it("dances every movement twice, each pass starting from the second drawing", () => {
    expect(moveMs).toBe(3600);
    for (const id of moves) {
      const timeline = poseTimeline(id);
      expect(timeline[0]).toEqual([0, true]);
      expect(timeline).toContainEqual([1800, true]);
      expect(timeline.every(([at]) => at < moveMs)).toBe(true);
    }
  });
  it("builds a dance of exactly three movements, repeats allowed", () => {
    expect(canAddToCombo([], "bow")).toBe(true);
    expect(canAddToCombo(["bow", "bow"], "bow")).toBe(true);
    expect(canAddToCombo(["jump", "bow", "spin"], "jump")).toBe(false);
    expect(canAddToCombo([], "pony")).toBe(false);
    expect(danceRoundLength("combo")).toBe(3);
    expect(danceRoundLength("single")).toBe(8);
    expect(parseDanceMode("combo")).toBe("combo");
    expect(parseDanceMode(["combo"])).toBeUndefined();
  });
});
