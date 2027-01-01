// «Примеры в столбик» (owner's request, 2026-12-28): column addition and subtraction up to 100,
// one column at a time. An apple is a unit, a crate of ten apples is a ten, so carrying is
// packing ten apples into a crate and borrowing is opening one.
//
// The problems are a fixed bank: every question is a whole recorded phrase, not glued numbers.

export type Operator = "+" | "−";
export type Problem = { a: number; b: number; operator: Operator };
export type Column = "units" | "tens";
export type Level = { id: string; title: string; problems: Problem[] };

export type Question = {
  column: Column;
  answer: number;
  options: number[];
  /** What the voice says when the column opens. */
  phrases: string[];
};

const add = (a: number, b: number): Problem => ({ a, b, operator: "+" });
const sub = (a: number, b: number): Problem => ({ a, b, operator: "−" });

export const problemsPerRound = 4;

export const levels: Level[] = [
  {
    id: "add",
    title: "Сложение",
    problems: [
      add(23, 14),
      add(31, 25),
      add(42, 16),
      add(54, 23),
      add(12, 35),
      add(61, 27),
      add(33, 44),
      add(15, 52),
      add(32, 21),
      add(66, 22),
      add(22, 15),
      add(13, 34),
      add(53, 24),
      add(14, 53),
      add(33, 22),
      add(31, 43),
    ],
  },
  {
    id: "add-carry",
    title: "Сложение с переносом",
    problems: [
      add(27, 15),
      add(38, 24),
      add(19, 36),
      add(45, 28),
      add(56, 17),
      add(29, 43),
      add(34, 38),
      add(48, 26),
      add(17, 35),
      add(15, 38),
      add(47, 25),
      add(55, 18),
      add(29, 13),
      add(34, 28),
      add(38, 36),
      add(59, 13),
    ],
  },
  {
    id: "sub",
    title: "Вычитание",
    problems: [
      sub(38, 15),
      sub(47, 23),
      sub(59, 34),
      sub(68, 42),
      sub(76, 51),
      sub(85, 32),
      sub(96, 44),
      sub(57, 26),
      sub(88, 26),
      sub(76, 34),
      sub(98, 43),
      sub(68, 12),
      sub(93, 41),
      sub(38, 12),
      sub(82, 51),
      sub(78, 55),
    ],
  },
  {
    id: "sub-borrow",
    title: "Вычитание с займом",
    problems: [
      sub(42, 17),
      sub(53, 28),
      sub(61, 35),
      sub(74, 46),
      sub(35, 18),
      sub(82, 54),
      sub(50, 23),
      sub(93, 67),
      sub(91, 35),
      sub(95, 58),
      sub(92, 37),
      sub(74, 16),
      sub(85, 38),
      sub(83, 58),
      sub(73, 47),
      sub(65, 38),
    ],
  },
];

export const tensOf = (value: number) => Math.floor(value / 10);
export const unitsOf = (value: number) => value % 10;

export function resultOf({ a, b, operator }: Problem) {
  return operator === "+" ? a + b : a - b;
}

/** Addition: ten apples or more go to the tens. */
export function carries({ a, b, operator }: Problem) {
  return operator === "+" && unitsOf(a) + unitsOf(b) >= 10;
}

/** Subtraction: not enough apples, a crate has to be opened. */
export function borrows({ a, b, operator }: Problem) {
  return operator === "−" && unitsOf(a) < unitsOf(b);
}

const phrase = (name: string) => `column-math.${name}`;

export function carryPhrase(problem: Problem) {
  return phrase(`carry-${unitsOf(resultOf(problem))}`);
}

export function resultPhrase(problem: Problem) {
  return phrase(`result-${resultOf(problem)}`);
}

function shuffled<T>(items: readonly T[], random: () => number) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** The answer and its two neighbours, so nothing but counting tells them apart. */
export function optionsFor(answer: number, random = Math.random) {
  const lowest = Math.max(0, answer - Math.floor(random() * 3));
  return shuffled([lowest, lowest + 1, lowest + 2], random);
}

export function questionFor(problem: Problem, column: Column, random = Math.random): Question {
  const { a, b, operator } = problem;
  const digit = column === "units" ? unitsOf : tensOf;
  let top = digit(a);
  let name: string;
  let answer: number;
  if (operator === "+") {
    const extra = column === "tens" && carries(problem) ? 1 : 0;
    answer = top + digit(b) + extra;
    name = `add-${top}-${digit(b)}${extra ? "-carry" : ""}`;
  } else {
    if (borrows(problem)) top += column === "units" ? 10 : -1;
    answer = top - digit(b);
    name = `sub-${top}-${digit(b)}`;
  }
  return {
    column,
    answer,
    options: optionsFor(answer, random),
    phrases: column === "tens" ? [phrase("tens"), phrase(name)] : [phrase(name)],
  };
}

export function roundProblems(level: Level, random = Math.random) {
  return shuffled(level.problems, random).slice(0, problemsPerRound);
}

/** Everything the voice can say in a problem, to check that it is recorded. */
export function phrasesOf(problem: Problem) {
  return [
    ...questionFor(problem, "units").phrases,
    ...questionFor(problem, "tens").phrases,
    ...(carries(problem) ? [carryPhrase(problem)] : []),
    ...(borrows(problem) ? [phrase("borrow")] : []),
    resultPhrase(problem),
  ];
}
