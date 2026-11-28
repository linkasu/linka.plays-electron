import { describe, expect, it } from "vitest";
import { allDone, combKnots, combNeedMs, partDone, type Knot } from "./model";
import { combPonies } from "./ponies";

const knot = (id: string, part: Knot["part"], x: number): Knot => ({
  id,
  part,
  x,
  y: 0.5,
  progress: 0,
});
const toPixels = (k: Knot) => ({ x: k.x * 1000, y: k.y * 1000 });

describe("comb pony", () => {
  it("combs only the locks under the comb, and only after enough time", () => {
    const knots = [knot("a", "mane", 0.3), knot("b", "mane", 0.32), knot("c", "tail", 0.9)];
    const gaze = { x: 310, y: 500 };
    expect(combKnots(knots, gaze, 60, 150, 300, toPixels)).toEqual([]);
    expect(knots[0].progress).toBeCloseTo(0.5);
    expect(knots[2].progress).toBe(0);
    const finished = combKnots(knots, gaze, 60, 150, 300, toPixels);
    expect(finished.map((k) => k.id)).toEqual(["a", "b"]);
    expect(partDone(knots, "mane")).toBe(true);
    expect(partDone(knots, "tail")).toBe(false);
    expect(allDone(knots)).toBe(false);
  });

  it("never undoes combing: looking away keeps the progress", () => {
    const knots = [knot("a", "mane", 0.3)];
    combKnots(knots, { x: 300, y: 500 }, 60, 100, 300, toPixels);
    combKnots(knots, { x: 900, y: 100 }, 60, 1000, 300, toPixels);
    expect(knots[0].progress).toBeCloseTo(1 / 3);
  });

  it("asks for a short look per lock, tied to the dwell setting", () => {
    expect(combNeedMs(1000)).toBe(300);
    expect(combNeedMs(300)).toBe(200);
    expect(combNeedMs(4000)).toBe(600);
  });

  it("every pony has locks on the mane and on the tail inside its picture", () => {
    expect(combPonies).toHaveLength(6);
    for (const pony of combPonies) {
      const mane = pony.knots.filter((k) => k.part === "mane");
      const tail = pony.knots.filter((k) => k.part === "tail");
      expect(mane.length).toBeGreaterThanOrEqual(6);
      expect(tail.length).toBeGreaterThanOrEqual(3);
      for (const k of pony.knots) {
        expect(k.x).toBeGreaterThan(0);
        expect(k.x).toBeLessThan(1);
        expect(k.y).toBeGreaterThan(0);
        expect(k.y).toBeLessThan(1);
      }
    }
  });
});
