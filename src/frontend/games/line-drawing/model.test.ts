import { describe, expect, it } from "vitest";
import ttsAssets from "../../data/ttsAssets.json";
import {
  drawingCheckpoints,
  drawingLevels,
  pickDrawingLevels,
  segmentControl,
  segmentPoints,
} from "./model";

describe("line drawing levels", () => {
  it("starts with the four simple shapes, then gives four different pictures", () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 50; seed++) {
      let value = seed / 50;
      const levels = pickDrawingLevels(() => (value = (value * 7.13 + 0.37) % 1));
      const ids = levels.map((level) => level.id);
      expect(ids.slice(0, 4)).toEqual(["straight-line", "corner", "triangle", "square"]);
      expect(ids).toHaveLength(8);
      expect(new Set(ids).size).toBe(8);
      ids.slice(4).forEach((id) => seen.add(id));
    }
    expect(seen.size).toBe(drawingLevels.length - 4);
  });

  it("has a recorded task for every drawing", () => {
    const texts = new Set(
      ttsAssets.filter((asset) => asset.game === "line-drawing").map((asset) => asset.text),
    );
    for (const level of drawingLevels) expect(texts.has(level.prompt), level.id).toBe(true);
  });

  it("curves outwards and still ends in the next point", () => {
    // Moving right along the top of a clockwise picture: outwards is up (smaller y).
    expect(segmentControl({ x: 0, y: 0 }, { x: 10, y: 0 }, 0.5).y).toBeLessThan(0);
    expect(segmentPoints({ x: 0, y: 0 }, { x: 10, y: 4 }, 0.5).at(-1)).toEqual({ x: 10, y: 4 });
    expect(segmentPoints({ x: 0, y: 0 }, { x: 10, y: 4 })).toEqual([{ x: 10, y: 4 }]);
    for (const level of drawingLevels)
      if (level.bulges) expect(level.bulges, level.id).toHaveLength(level.points.length);
  });

  it("keeps every level drawable with at least two points inside normalized bounds", () => {
    for (const level of drawingLevels) {
      expect(level.points.length, level.id).toBeGreaterThanOrEqual(2);
      const uniquePoints = new Set<string>();
      for (const point of level.points) {
        expect(point.x, level.id).toBeGreaterThanOrEqual(0);
        expect(point.x, level.id).toBeLessThanOrEqual(1);
        expect(point.y, level.id).toBeGreaterThanOrEqual(0);
        expect(point.y, level.id).toBeLessThanOrEqual(1);
        uniquePoints.add(`${point.x}:${point.y}`);
      }
      expect(uniquePoints.size, level.id).toBe(level.points.length);
    }
  });

  it("requires closed drawings to return to the first checkpoint", () => {
    for (const level of drawingLevels) {
      const checkpoints = drawingCheckpoints(level);
      expect(checkpoints).toHaveLength(level.points.length + (level.closed ? 1 : 0));
      if (level.closed) expect(checkpoints.at(-1)).toBe(level.points[0]);
    }
  });
});
