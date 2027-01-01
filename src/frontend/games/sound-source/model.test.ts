import { describe, expect, it } from "vitest";
import ttsAssets from "../../data/ttsAssets.json";
import {
  advanceSoundSourceHint,
  createSoundOrder,
  createSoundRound,
  soundsAlike,
  soundSources,
} from "./model";

describe("sound source hint state", () => {
  it("keeps the target marker hidden at the start of every round", () => {
    expect(advanceSoundSourceHint("revealed", "new-round")).toBe("hidden");
  });

  it("reveals the target only after a mistake or an explicit hint", () => {
    expect(advanceSoundSourceHint("hidden", "mistake")).toBe("revealed");
    expect(advanceSoundSourceHint("hidden", "hint-requested")).toBe("revealed");
  });
});

describe("sound source rounds", () => {
  it("asks eight different sounds and never mixes soft noises", () => {
    for (let game = 0; game < 50; game += 1) {
      const order = createSoundOrder();
      const rounds = Array.from({ length: 8 }, (_, step) => createSoundRound(step, order));
      expect(new Set(rounds.map((round) => round.target.id)).size).toBe(8);
      expect(rounds.map((round) => round.choices.length)).toEqual([2, 2, 2, 3, 3, 3, 4, 4]);
      for (const { choices, target } of rounds) {
        expect(choices).toContain(target);
        expect(new Set(choices).size).toBe(choices.length);
        for (const a of choices)
          for (const b of choices) expect(soundsAlike(a.id, b.id)).toBe(false);
      }
    }
  });

  it("has a sound file and a recorded answer for every source", () => {
    const files = Object.keys(
      import.meta.glob("../../../../public/audio/sfx/sound-source/*.mp3"),
    ).map((path) => path.replace(/^.*public/, ""));
    const ids = new Set(ttsAssets.map((asset) => asset.id));
    expect(soundSources).toHaveLength(12);
    for (const source of soundSources) {
      expect(files).toContain(source.soundPath);
      expect(ids.has(`sound-source.correct.${source.id}`), source.id).toBe(true);
    }
  });
});
