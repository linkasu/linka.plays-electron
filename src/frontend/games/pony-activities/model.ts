export type Activity = "pony-dance" | "brush-teeth" | "feed-pony";

export const moves = ["jump", "bow", "spin"];
/** When a moving pony changes between its two drawings, ms; the movement starts from the second. */
export const poseSwaps: Record<string, number[]> = {
  jump: [450, 1250],
  bow: [450, 1350],
  spin: [450, 900, 1350],
};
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
