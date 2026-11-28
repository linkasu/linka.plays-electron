import { describe, expect, it } from "vitest";
import ttsAssets from "../../data/ttsAssets.json";
import { canStart, chorePhraseAssetId, freshStates, kitchen, roomDone } from "./model";

describe("pony housekeeper", () => {
  it("lets any chore start in any order, one at a time", () => {
    const states = freshStates(kitchen);
    expect(canStart(states, "kettle")).toBe(true);
    expect(canStart(states, "dishes")).toBe(true);
    states.kettle = "doing";
    // The pony is busy: other chores wait, stray looks do not queue up.
    expect(canStart(states, "dishes")).toBe(false);
    states.kettle = "done";
    expect(canStart(states, "kettle")).toBe(false);
    expect(canStart(states, "dishes")).toBe(true);
  });

  it("is done when every chore is done", () => {
    const states = freshStates(kitchen);
    expect(roomDone(states)).toBe(false);
    for (const chore of kitchen.chores) states[chore.id] = "done";
    expect(roomDone(states)).toBe(true);
  });

  it("keeps chores apart and inside the scene, each with its voiced phrase", () => {
    const ids = new Set(ttsAssets.map((asset) => asset.id));
    const sorted = [...kitchen.chores].sort((a, b) => a.x - b.x);
    for (let i = 1; i < sorted.length; i++) {
      const gap = sorted[i].x - sorted[i].width / 2 - (sorted[i - 1].x + sorted[i - 1].width / 2);
      expect(gap).toBeGreaterThan(0.08);
    }
    for (const chore of kitchen.chores) {
      expect(chore.x - chore.width / 2).toBeGreaterThan(0);
      expect(chore.x + chore.width / 2).toBeLessThan(1);
      expect(ids.has(chorePhraseAssetId(chore.id))).toBe(true);
    }
    expect(ids.has("pony-housekeeper.prompt")).toBe(true);
    expect(ids.has("pony-housekeeper.all-done")).toBe(true);
  });
});
