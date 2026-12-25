export type Activity = "pony-dance" | "brush-teeth" | "feed-pony";

export const moves = ["jump", "bow", "spin"];
export const teeth = [
  "top-left",
  "top-middle",
  "top-right",
  "bottom-left",
  "bottom-middle",
  "bottom-right",
];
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
