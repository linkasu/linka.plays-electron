import { describe, expect, it } from "vitest";
import ttsAssets from "../../data/ttsAssets.json";
import {
  canStart,
  chorePhraseAssetId,
  choreTaskAssetId,
  freshStates,
  kitchen,
  pickTask,
  roomDone,
  rooms,
  totalChores,
} from "./model";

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

  it("«Помоги пони» asks only for chores that are still to do", () => {
    const states = freshStates(kitchen);
    states.dishes = "done";
    const asked = new Set(Array.from({ length: 60 }, () => pickTask(states)));
    expect([...asked].sort()).toEqual(["flower", "kettle"]);
    states.flower = states.kettle = "done";
    expect(pickTask(states)).toBeUndefined();
  });

  it("is done when every chore is done", () => {
    const states = freshStates(kitchen);
    expect(roomDone(states)).toBe(false);
    for (const chore of kitchen.chores) states[chore.id] = "done";
    expect(roomDone(states)).toBe(true);
  });

  it("a whole day: six rooms, three chores each, every chore id unique", () => {
    expect(rooms.map((room) => room.id)).toEqual([
      "kitchen",
      "bedroom",
      "bathroom",
      "hall",
      "garden",
      "evening",
    ]);
    expect(totalChores).toBe(18);
    const ids = rooms.flatMap((room) => room.chores.map((chore) => chore.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("uses the matching prop for each chore", () => {
    const poses = Object.fromEntries(
      rooms.flatMap((room) => room.chores.map((c) => [c.id, c.pose])),
    );
    expect(poses).toEqual({
      dishes: "wash",
      flower: "water",
      kettle: "kettle",
      bed: "bed",
      toys: "toys",
      shelf: "wipe",
      laundry: "laundry",
      line: "line",
      mirror: "wipe",
      trash: "trash",
      floor: "sweep",
      boots: "boots",
      flowers: "water",
      apples: "apples",
      kitten: "kitten",
      table: "tray",
      lamp: "reach",
      door: "reach",
    });
  });

  it("keeps chores apart and inside the scene, each with its voiced phrase", () => {
    const voiced = new Set(ttsAssets.map((asset) => asset.id));
    for (const room of rooms) {
      const sorted = [...room.chores].sort((a, b) => a.x - b.x);
      for (let i = 1; i < sorted.length; i++) {
        const gap = sorted[i].x - sorted[i].width / 2 - (sorted[i - 1].x + sorted[i - 1].width / 2);
        expect(gap, `${room.id}: ${sorted[i - 1].id} / ${sorted[i].id}`).toBeGreaterThan(0.04);
      }
      for (const chore of room.chores) {
        expect(chore.x - chore.width / 2).toBeGreaterThan(0);
        expect(chore.x + chore.width / 2).toBeLessThan(1);
        expect(voiced.has(chorePhraseAssetId(chore.id)), chore.id).toBe(true);
        expect(voiced.has(choreTaskAssetId(chore.id)), chore.id).toBe(true);
      }
    }
    expect(voiced.has("pony-housekeeper.prompt")).toBe(true);
    expect(voiced.has("pony-housekeeper.all-done")).toBe(true);
  });
});
