export type Activity = "pony-dance" | "brush-teeth" | "feed-pony";

export const moves = ["jump", "bow", "spin"];
/** When a moving pony changes between its two drawings, ms; the movement starts from the second. */
export const poseSwaps: Record<string, number[]> = {
  jump: [450, 1250],
  bow: [450, 1350],
  spin: [450, 900, 1350],
};
/** One pass of a movement, ms (the CSS animations last as long). */
export const movePassMs = 1800;
/** Tester (dev.109): «чуть подольше» — every movement is danced twice in a row. */
export const movePasses = 2;
export const moveMs = movePassMs * movePasses;

/** Tester (dev.109): a dance of three movements in any order, then a new one. */
export type DanceMode = "single" | "combo";
export const comboLength = 3;
export const combosPerRound = 3;

export function parseDanceMode(value: unknown): DanceMode | undefined {
  return value === "single" || value === "combo" ? value : undefined;
}

export function danceRoundLength(mode: DanceMode) {
  return mode === "combo" ? combosPerRound : 8;
}

/** [ms, second drawing?] for every pass of one movement. */
export function poseTimeline(move: string): [number, boolean][] {
  const timeline: [number, boolean][] = [];
  for (let pass = 0; pass < movePasses; pass++) {
    const start = pass * movePassMs;
    timeline.push([start, true]);
    poseSwaps[move].forEach((at, i) => timeline.push([start + at, i % 2 === 1]));
  }
  return timeline;
}

export function canAddToCombo(combo: readonly string[], id: string) {
  return combo.length < comboLength && moves.includes(id);
}
export const teeth = ["tooth-1", "tooth-2", "tooth-3", "tooth-4", "tooth-5", "tooth-6"];
export const pairs = [
  ["apple", "carrot"],
  ["hay", "bread"],
  ["sugar", "cookie"],
];
export const labels: Record<string, string> = {
  jump: "Прыжок",
  bow: "Поклон",
  spin: "Кружение",
  apple: "Яблоко",
  carrot: "Морковка",
  bread: "Хлеб",
  hay: "Сено",
  sugar: "Сахар",
  cookie: "Печенье",
};

export function roundLength(game: Activity) {
  if (game === "pony-dance") return 8;
  return game === "brush-teeth" ? teeth.length : pairs.flat().length;
}

export function visibleItems(game: Activity, done: readonly string[]) {
  if (game === "pony-dance") return moves;
  if (game === "brush-teeth") return teeth;
  return pairs.find((pair) => pair.some((item) => !done.includes(item))) ?? [];
}

export function canSelect(game: Activity, done: readonly string[], id: string) {
  return (
    done.length < roundLength(game) &&
    visibleItems(game, done).includes(id) &&
    (game === "pony-dance" || !done.includes(id))
  );
}
