export type ConstellationBlueprint = {
  id: string;
  name: string;
  hue: number;
  label: { x: number; y: number };
  points: { x: number; y: number }[];
  links: [number, number][];
};

export const constellationsPerGame = 4;
/** As many stars as the original four constellations had: a game does not get longer. */
export const maxStarsPerGame = 33;

// The first four: line geometry is adapted from d3-celestial constellations.lines.json. The other
// four are projected from the stars' sky coordinates, north up and east left.
export const constellationBlueprints: ConstellationBlueprint[] = [
  {
    id: "ursa-major",
    name: "Большая Медведица",
    hue: 46,
    label: { x: 50, y: 30 },
    points: [
      { x: 44.4, y: 43.6 },
      { x: 1.1, y: 23.3 },
      { x: 0, y: 46.4 },
      { x: 31.4, y: 57.9 },
      { x: 67.7, y: 48.2 },
      { x: 85.7, y: 52.6 },
      { x: 100, y: 76.7 },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: "cassiopeia",
    name: "Кассиопея",
    hue: 292,
    label: { x: 52, y: 28 },
    points: [
      { x: 100, y: 22.8 },
      { x: 72.8, y: 49 },
      { x: 45.2, y: 45.3 },
      { x: 29.8, y: 77.2 },
      { x: 0, y: 57.3 },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    id: "orion",
    name: "Орион",
    hue: 206,
    label: { x: 50, y: 20 },
    points: [
      { x: 16.7, y: 21.6 },
      { x: 46.5, y: 36.6 },
      { x: 76.2, y: 32.4 },
      { x: 83.3, y: 23.5 },
      { x: 18.2, y: 8.2 },
      { x: 26.3, y: 0.8 },
      { x: 31.3, y: 0 },
      { x: 53.3, y: 62.9 },
      { x: 62, y: 69.4 },
      { x: 36.1, y: 94.2 },
      { x: 45.9, y: 71.2 },
      { x: 68.9, y: 100 },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 4],
      [4, 5],
      [5, 6],
      [1, 7],
      [7, 8],
      [8, 2],
      [9, 10],
      [10, 7],
      [8, 11],
    ],
  },
  {
    id: "cygnus",
    name: "Лебедь",
    hue: 226,
    label: { x: 51, y: 28 },
    points: [
      { x: 93.4, y: 91.1 },
      { x: 73.4, y: 76.3 },
      { x: 55.4, y: 51.6 },
      { x: 27.5, y: 32.4 },
      { x: 16, y: 6.4 },
      { x: 6.6, y: 0 },
      { x: 69.8, y: 31.8 },
      { x: 36, y: 72 },
      { x: 16.8, y: 100 },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [6, 2],
      [2, 7],
      [7, 8],
    ],
  },
  {
    id: "ursa-minor",
    name: "Малая Медведица",
    hue: 52,
    label: { x: 80, y: 40 },
    points: [
      { x: 44.3, y: 0 },
      { x: 37.4, y: 20.3 },
      { x: 34.7, y: 44.9 },
      { x: 46, y: 68.8 },
      { x: 65.3, y: 85.8 },
      { x: 56, y: 100 },
      { x: 35.3, y: 78.9 },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 3],
    ],
  },
  {
    id: "lyra",
    name: "Лира",
    hue: 268,
    label: { x: 88, y: 62 },
    points: [
      { x: 86.4, y: 0 },
      { x: 61.6, y: 19.8 },
      { x: 29.9, y: 31.4 },
      { x: 13.6, y: 100 },
      { x: 44.2, y: 89.3 },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ],
  },
  {
    id: "delphinus",
    name: "Дельфин",
    hue: 190,
    label: { x: 24, y: 62 },
    points: [
      { x: 83.9, y: 100 },
      { x: 61.6, y: 31.8 },
      { x: 51.1, y: 4.5 },
      { x: 16.1, y: 0 },
      { x: 32, y: 21.8 },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 1],
    ],
  },
  {
    id: "corona-borealis",
    name: "Северная Корона",
    hue: 330,
    label: { x: 50, y: 28 },
    points: [
      { x: 84.1, y: 13.7 },
      { x: 100, y: 44.1 },
      { x: 80.1, y: 77.3 },
      { x: 55.6, y: 83.3 },
      { x: 34.5, y: 86.3 },
      { x: 10.3, y: 74.8 },
      { x: 0, y: 33.7 },
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
];

export function starCount(list: readonly ConstellationBlueprint[]) {
  return list.reduce((sum, constellation) => sum + constellation.points.length, 0);
}

function combinations<T>(items: readonly T[], size: number): T[][] {
  if (size === 0) return [[]];
  return items.flatMap((item, index) =>
    combinations(items.slice(index + 1), size - 1).map((rest) => [item, ...rest]),
  );
}

/** Four different constellations in random order, never longer than `maxStarsPerGame`. */
export function pickConstellations(random = Math.random): ConstellationBlueprint[] {
  const sets = combinations(constellationBlueprints, constellationsPerGame).filter(
    (set) => starCount(set) <= maxStarsPerGame,
  );
  const picked = [...sets[Math.floor(random() * sets.length)]];
  for (let i = picked.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }
  return picked;
}
