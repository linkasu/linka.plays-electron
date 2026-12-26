import { describe, expect, it } from "vitest";
import { canSelect, visibleItems, moves, pairs, teeth } from "./model";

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
});
