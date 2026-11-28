// «Пони-хозяйка» (owner's idea, 2026-11-28; docs/ideas/pony-games.md #20): the pony does the
// housework. Look at something that needs doing — the dirty dishes, a wilted flower, a cold
// kettle — and the pony walks there and does it. No mistakes: any chore, in any order. While
// the pony works the other chores rest, so stray looks do not queue up.
// First room: the kitchen with three chores, to try with the tester before more rooms.

export type PonyPose = "stand" | "wash" | "water" | "kettle";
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
  background: string;
  ponyStartX: number;
  ponyBottom: number;
  chores: Chore[];
};

export const kitchen: Room = {
  id: "kitchen",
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

export function choreTodo(id: string) {
  return `pony-housekeeper/${id}-todo`;
}

export function choreDone(id: string) {
  return `pony-housekeeper/${id}-done`;
}

export function chorePhraseAssetId(id: string) {
  return `pony-housekeeper.done.${id}`;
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
