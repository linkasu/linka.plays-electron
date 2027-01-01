// «Пони-хозяйка» (owner's idea, 2026-11-28; docs/ideas/pony-games.md #20): the pony does the
// housework. Look at something that needs doing — the dirty dishes, a wilted flower, a cold
// kettle — and the pony walks there and does it. No mistakes: any chore, in any order. While
// the pony works the other chores rest, so stray looks do not queue up.
// A day in the pony's house: kitchen → bedroom → bathroom → hall → garden → evening, three
// chores per room. When a room is done the next one opens; in the evening guests come.

export type PonyPose =
  | "stand"
  | "wash"
  | "water"
  | "kettle"
  | "sweep"
  | "wipe"
  | "tray"
  | "boots"
  | "trash"
  | "toys"
  | "bed"
  | "laundry"
  | "line"
  | "apples"
  | "kitten"
  | "reach";
export type ChoreState = "todo" | "doing" | "done";

export type Chore = {
  id: string;
  /** Pictures: images/pony-housekeeper/<id>-todo.png and <id>-done.png. */
  pose: PonyPose;
  /** The object: centre x, bottom y and width, in fractions of the scene (16:9). */
  x: number;
  bottom: number;
  width: number;
  /** Where the pony stands while doing it (centre x, bottom y) and where she looks. */
  ponyX: number;
  ponyBottom: number;
  facing: "left" | "right";
};

export type Room = {
  id: string;
  /** Read by screen readers: what the scene shows. */
  title: string;
  background: string;
  ponyStartX: number;
  ponyBottom: number;
  chores: Chore[];
};

export const kitchen: Room = {
  id: "kitchen",
  title: "Кухня",
  background: "pony-housekeeper/kitchen",
  ponyStartX: 0.5,
  ponyBottom: 0.97,
  chores: [
    {
      id: "dishes",
      pose: "wash",
      x: 0.17,
      bottom: 0.57,
      width: 0.21,
      ponyX: 0.38,
      ponyBottom: 0.97,
      facing: "left",
    },
    {
      id: "flower",
      pose: "water",
      x: 0.5,
      bottom: 0.555,
      width: 0.17,
      ponyX: 0.33,
      ponyBottom: 0.97,
      facing: "right",
    },
    {
      id: "kettle",
      pose: "kettle",
      x: 0.8,
      bottom: 0.53,
      width: 0.17,
      ponyX: 0.62,
      ponyBottom: 0.97,
      facing: "right",
    },
  ],
};

const chore = (
  id: string,
  pose: PonyPose,
  x: number,
  bottom: number,
  width: number,
  ponyX: number,
  facing: Chore["facing"],
): Chore => ({ id, pose, x, bottom, width, ponyX, ponyBottom: 0.97, facing });

/** `start`: where the pony waits when the room opens — a free spot, not in front of a chore. */
const room = (id: string, title: string, start: number, chores: Chore[]): Room => ({
  id,
  title,
  background: `pony-housekeeper/${id}`,
  ponyStartX: start,
  ponyBottom: 0.97,
  chores,
});

export const rooms: Room[] = [
  kitchen,
  // Places measured on the room pictures (fractions of the 16:9 scene).
  room("bedroom", "Спальня", 0.78, [
    chore("bed", "bed", 0.18, 0.95, 0.3, 0.42, "left"),
    chore("toys", "toys", 0.5, 0.93, 0.2, 0.33, "right"),
    chore("shelf", "wipe", 0.85, 0.55, 0.22, 0.68, "right"),
  ]),
  room("bathroom", "Ванная", 0.76, [
    chore("laundry", "laundry", 0.15, 0.95, 0.22, 0.34, "left"),
    chore("line", "line", 0.47, 0.95, 0.28, 0.67, "left"),
    // Above the sink of the background.
    chore("mirror", "wipe", 0.835, 0.43, 0.15, 0.68, "right"),
  ]),
  room("hall", "Прихожая", 0.86, [
    chore("trash", "trash", 0.17, 0.95, 0.17, 0.35, "left"),
    chore("floor", "sweep", 0.42, 0.97, 0.22, 0.27, "right"),
    chore("boots", "boots", 0.68, 0.96, 0.17, 0.85, "left"),
  ]),
  room("garden", "Сад", 0.63, [
    chore("flowers", "water", 0.15, 0.95, 0.24, 0.34, "left"),
    chore("apples", "apples", 0.47, 0.95, 0.18, 0.33, "right"),
    chore("kitten", "kitten", 0.8, 0.95, 0.19, 0.64, "right"),
  ]),
  room("evening", "Вечер в гостиной", 0.645, [
    chore("table", "tray", 0.18, 0.95, 0.28, 0.38, "left"),
    chore("lamp", "reach", 0.5, 0.92, 0.2, 0.33, "right"),
    // Stands where the background door was erased.
    chore("door", "reach", 0.84, 0.8, 0.3, 0.66, "right"),
  ]),
];

/** The other five ponies come for tea when the evening door is opened. */
export const guests = [
  "comb-pony/pony-1",
  "comb-pony/pony-2",
  "comb-pony/pony-3",
  "comb-pony/pony-5",
  "comb-pony/pony-6",
];

export const totalChores = rooms.reduce((sum, r) => sum + r.chores.length, 0);

export function choreTodo(id: string) {
  return `pony-housekeeper/${id}-todo`;
}

export function choreDone(id: string) {
  return `pony-housekeeper/${id}-done`;
}

export function chorePhraseAssetId(id: string) {
  return `pony-housekeeper.done.${id}`;
}

/** «Помоги пони полить цветок.» — the request in the «Помоги пони» mode. */
export function choreTaskAssetId(id: string) {
  return `pony-housekeeper.task.${id}`;
}

/** «Помоги пони»: which of the chores still to do is asked next. */
export function pickTask(states: Record<string, ChoreState>, random = Math.random) {
  const left = Object.keys(states).filter((id) => states[id] === "todo");
  return left[Math.floor(random() * left.length)];
}

/** A chore can be started when it still needs doing and the pony is free. */
export function canStart(states: Record<string, ChoreState>, id: string) {
  const busy = Object.values(states).some((state) => state === "doing");
  return !busy && states[id] === "todo";
}

export function roomDone(states: Record<string, ChoreState>) {
  return Object.values(states).every((state) => state === "done");
}

export function freshStates(room: Room): Record<string, ChoreState> {
  return Object.fromEntries(room.chores.map((chore) => [chore.id, "todo" as ChoreState]));
}
