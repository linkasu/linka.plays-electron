import { describe, expect, it } from "vitest";
import ttsAssets from "../../data/ttsAssets.json";
import {
  borrows,
  carries,
  levels,
  optionsFor,
  phrasesOf,
  problemsPerRound,
  questionFor,
  resultOf,
  roundProblems,
  tensOf,
  unitsOf,
} from "./model";

const problems = levels.flatMap((level) => level.problems);

describe("column-math", () => {
  it("keeps each level to its own kind of problem, below 100", () => {
    const [add, addCarry, sub, subBorrow] = levels.map((level) => level.problems);
    expect(add.every((p) => p.operator === "+" && !carries(p))).toBe(true);
    expect(addCarry.every(carries)).toBe(true);
    expect(sub.every((p) => p.operator === "−" && !borrows(p))).toBe(true);
    expect(subBorrow.every(borrows)).toBe(true);
    for (const problem of problems) {
      expect(resultOf(problem)).toBeGreaterThanOrEqual(10);
      expect(resultOf(problem)).toBeLessThan(100);
    }
  });

  it("the two columns give the digits of the result", () => {
    for (const problem of problems) {
      const units = questionFor(problem, "units").answer;
      const tens = questionFor(problem, "tens").answer;
      expect(units % 10).toBe(unitsOf(resultOf(problem)));
      expect(units >= 10).toBe(carries(problem));
      expect(tens).toBe(tensOf(resultOf(problem)));
    }
  });

  it("offers three different answers with the right one among them", () => {
    for (let answer = 0; answer <= 18; answer++) {
      for (const value of [0, 0.4, 0.99]) {
        const options = optionsFor(answer, () => value);
        expect(new Set(options).size).toBe(3);
        expect(options).toContain(answer);
        expect(Math.min(...options)).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("gives every level sixteen different problems", () => {
    for (const level of levels) {
      const keys = level.problems.map(({ a, b }) => [a, b].sort().join(":"));
      expect(new Set(keys).size, level.id).toBe(16);
    }
  });

  it("does not repeat a problem within a round", () => {
    for (const level of levels) {
      const round = roundProblems(level);
      expect(round).toHaveLength(problemsPerRound);
      expect(new Set(round).size).toBe(problemsPerRound);
    }
  });

  it("has a recorded phrase for every step", () => {
    const recorded = new Set(ttsAssets.map((asset) => asset.id));
    const missing = problems.flatMap(phrasesOf).filter((id) => !recorded.has(id));
    expect(missing).toEqual([]);
  });
});
