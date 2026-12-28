import { describe, expect, it } from "vitest";
import ttsAssets from "../../data/ttsAssets.json";
import { melodiesPerRound, melodyFor, nextStage, notePath, singers, stages } from "./model";

describe("repeat-pony", () => {
  it("starts with two ponies and one note and grows to four of each", () => {
    expect(stages[0]).toEqual({ ponies: ["bass", "sparkle"], notes: 1 });
    expect(stages.at(-1)).toMatchObject({ ponies: { length: 4 }, notes: 4 });
    for (let i = 1; i < stages.length; i++) {
      const more = stages[i].ponies.length - stages[i - 1].ponies.length;
      expect(more + stages[i].notes - stages[i - 1].notes).toBe(1);
    }
    expect(melodiesPerRound).toBe(6);
  });

  it("gets harder only after a melody without mistakes", () => {
    expect(nextStage(0, 0)).toBe(1);
    expect(nextStage(2, 1)).toBe(2);
    expect(nextStage(stages.length - 1, 0)).toBe(stages.length - 1);
  });

  it("uses only the ponies on the stage, never one twice in a row, never the last melody", () => {
    stages.forEach((stage, index) => {
      let previous = melodyFor(index);
      for (let i = 0; i < 200; i++) {
        const melody = melodyFor(index, previous);
        expect(melody).toHaveLength(stage.notes);
        expect(melody).not.toEqual(previous);
        melody.forEach((pony, at) => {
          expect(stage.ponies).toContain(pony);
          expect(pony).not.toBe(melody[at - 1]);
        });
        previous = melody;
      }
    });
  });

  it("has a note for every pony and a voice for every phrase", () => {
    const files = Object.keys(import.meta.glob("/public/audio/sfx/repeat-pony/*.ogg"));
    for (const { role } of singers) expect(files).toContain(`/public/${notePath(role)}`);
    const recorded = ttsAssets.map((asset) => asset.id);
    for (const phrase of ["prompt", "rules", "your-turn", "mistake"])
      expect(recorded).toContain(`repeat-pony.${phrase}`);
  });
});
