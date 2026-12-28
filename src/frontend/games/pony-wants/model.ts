// Что хочет пони? (docs/ideas/pony-games.md, №13). The pony is hungry, hot or sleepy; the child
// sees it and gives her food, water or the bed.

export const needs = [
  { id: "eat", item: "Еда" },
  { id: "drink", item: "Вода" },
  { id: "sleep", item: "Кровать" },
] as const;

export type Need = (typeof needs)[number]["id"];

export const scenesPerRound = 6;

function shuffled(random: () => number): Need[] {
  const rest = needs.map(({ id }) => id);
  const result: Need[] = [];
  while (rest.length) result.push(...rest.splice(Math.floor(random() * rest.length), 1));
  return result;
}

/** Every need twice, never the same one two times in a row. */
export function roundNeeds(random: () => number = Math.random): Need[] {
  const first = shuffled(random);
  const second = shuffled(random);
  if (second[0] === first[2]) second.push(second.shift()!);
  return [...first, ...second];
}
