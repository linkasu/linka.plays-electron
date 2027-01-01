import { describe, expect, it } from "vitest";
import {
  constellationBlueprints,
  constellationsPerGame,
  maxStarsPerGame,
  pickConstellations,
  starCount,
} from "./constellations";

describe("starry-sky constellations", () => {
  it("gives four different constellations and no more stars than before", () => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 200; seed++) {
      let value = seed / 200;
      const picked = pickConstellations(() => (value = (value * 7.13 + 0.37) % 1));
      expect(new Set(picked.map((item) => item.id)).size).toBe(constellationsPerGame);
      expect(starCount(picked)).toBeLessThanOrEqual(maxStarsPerGame);
      picked.forEach((item) => seen.add(item.id));
    }
    expect(seen.size).toBe(constellationBlueprints.length);
  });

  it("links existing stars inside the frame", () => {
    for (const { id, points, links } of constellationBlueprints) {
      for (const point of points)
        for (const value of [point.x, point.y]) {
          expect(value, id).toBeGreaterThanOrEqual(0);
          expect(value, id).toBeLessThanOrEqual(100);
        }
      const linked = new Set(links.flat());
      expect(linked.size, id).toBe(points.length);
      expect(Math.max(...linked), id).toBe(points.length - 1);
    }
  });
});
