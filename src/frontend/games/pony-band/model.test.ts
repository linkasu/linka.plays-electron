import { describe, expect, it } from "vitest";
import ttsAssets from "../../data/ttsAssets.json";
import {
  beatSeconds,
  conductorArtId,
  conductorTaskAssetId,
  joinTime,
  loopOffset,
  loopSeconds,
  ponyArtId,
  ponyMusicPath,
  ponyRoles,
  ponySong,
  ponySongCount,
  ponyStyles,
  songMusicId,
} from "./model";

// The rendered loops in public/: only the file names are needed, nothing is loaded.
const musicFiles = new Set(
  Object.keys(import.meta.glob("../../../../public/audio/music/pony-band/*/*.ogg")).map((path) =>
    path.replace(/^.*public\//, ""),
  ),
);

const artFiles = new Set(
  Object.keys(import.meta.glob("../../../../public/images/pony-band/*.png")).map((path) =>
    path.replace(/^.*images\//, ""),
  ),
);

describe("pony band", () => {
  it("brings a pony in on the next beat of the music already playing", () => {
    const beat = 0.5;
    // The song started at 10 s; a pony chosen at 12.31 s comes in on the beat at 12.5 s.
    expect(joinTime(10, 12.31, beat)).toBeCloseTo(12.5);
    // Too close to a beat to schedule it in time: it waits for the next one.
    expect(joinTime(10, 12.48, beat)).toBeCloseTo(13);
    expect(joinTime(10, 12.46, beat)).toBeCloseTo(12.5);
    // Never waits longer than a beat (plus the scheduling lead).
    for (let now = 10; now < 30; now += 0.137) {
      const at = joinTime(10, now, beat);
      expect(at).toBeGreaterThanOrEqual(now);
      expect(at - now).toBeLessThanOrEqual(beat + 0.03 + 1e-9);
    }
  });

  it("starts a joining pony at the same place in the song as the others", () => {
    const style = ponyStyles[0];
    const loop = loopSeconds(style);
    expect(loopOffset(3.5, loop)).toBeCloseTo(3.5);
    expect(loopOffset(loop + 2, loop)).toBeCloseTo(2);
    expect(loopOffset(5 * loop, loop)).toBeCloseTo(0);
  });

  it("matches the rendered loops: same length for all six parts of a style", () => {
    const expected: Record<string, number> = {
      "pop": 16,
      "rock": 15.36,
      "classic": 19.2,
      "jazz": 16,
      "lullaby": 18,
      "disco": 16,
      "country": 16,
      "folk": 15.36,
      "samba": 19.2,
      "reggae": 12.8,
      "pop-2": 19.2,
      "rock-2": 16,
      "classic-2": 12,
      "jazz-2": 19.2,
      "lullaby-2": 18,
      "disco-2": 15.36,
      "country-2": 19.2,
      "folk-2": 19.2,
      "samba-2": 16,
      "reggae-2": 12,
    };
    for (let turn = 0; turn < ponySongCount; turn++) {
      const style = ponySong(turn);
      const musicId = songMusicId(style);
      expect(loopSeconds(style), musicId).toBeCloseTo(expected[musicId]);
      expect(beatSeconds(style)).toBeGreaterThan(0);
      for (const role of ponyRoles) {
        expect(musicFiles.has(ponyMusicPath(musicId, role)), `${musicId}/${role}`).toBe(true);
      }
    }
  });

  it("the conductor goes through all styles, then again with the second melodies", () => {
    const songs = Array.from({ length: ponySongCount }, (_, turn) => ponySong(turn));
    expect(songs).toHaveLength(20);
    expect(new Set(songs.map(songMusicId)).size).toBe(20);
    expect(songs.slice(0, 10)).toEqual(ponyStyles);
    expect(songs.slice(10).map((song) => song.id)).toEqual(ponyStyles.map((style) => style.id));
    expect(songs[10].instruments).toEqual(songs[0].instruments);
    expect(ponySong(ponySongCount)).toBe(ponyStyles[0]);
  });

  it("has a picture of every pony and conductor", () => {
    for (const style of ponyStyles) {
      expect(artFiles.has(`${conductorArtId(style.id)}.png`), style.id).toBe(true);
      for (const role of ponyRoles)
        expect(artFiles.has(`${ponyArtId(style.id, role)}.png`), `${style.id}/${role}`).toBe(true);
    }
  });

  it("has the voiced task and rules", () => {
    const ids = new Set(ttsAssets.map((asset) => asset.id));
    expect(ids.has("pony-band.prompt")).toBe(true);
    expect(ids.has("pony-band.rules")).toBe(true);
  });

  it("conductor task: a voiced task for every instrument of every style", () => {
    const ids = new Set(ttsAssets.map((asset) => asset.id));
    for (const style of ponyStyles)
      for (const role of ponyRoles)
        expect(ids.has(conductorTaskAssetId(style, role)), `${style.id}/${role}`).toBe(true);
    expect(conductorTaskAssetId(ponyStyles[0], "lead")).toBe("pony-band.task.saksofon");
    for (const id of ["pony-band.mode-choice", "pony-band.task-mistake", "pony-band.task-done"])
      expect(ids.has(id), id).toBe(true);
  });
});
