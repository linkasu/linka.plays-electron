import type { PonyRole } from "../pony-band/model";

// Повтори за пони (docs/ideas/pony-games.md, №9). The ponies play one note each, the child looks
// at them in the same order. It starts with two ponies and one note.

/** On the stage in this order, from the low note to the high one. */
export const singers = [
  { role: "bass", color: "#4aa3ff", label: "Голубая пони" },
  { role: "chords", color: "#3ccf91", label: "Зелёная пони" },
  { role: "keys", color: "#f2c300", label: "Жёлтая пони" },
  { role: "sparkle", color: "#ff6fae", label: "Розовая пони" },
] as const satisfies readonly { role: PonyRole; color: string; label: string }[];

export type Singer = (typeof singers)[number]["role"];

/** Who is on the stage and how many notes are played. */
export const stages: { ponies: Singer[]; notes: number }[] = [
  { ponies: ["bass", "sparkle"], notes: 1 },
  { ponies: ["bass", "sparkle"], notes: 2 },
  { ponies: ["bass", "keys", "sparkle"], notes: 2 },
  { ponies: ["bass", "keys", "sparkle"], notes: 3 },
  { ponies: ["bass", "chords", "keys", "sparkle"], notes: 3 },
  { ponies: ["bass", "chords", "keys", "sparkle"], notes: 4 },
];

export const melodiesPerRound = stages.length;

/** It gets harder only after a melody repeated without a mistake. */
export function nextStage(stage: number, mistakes: number) {
  return mistakes === 0 ? Math.min(stage + 1, stages.length - 1) : stage;
}

/**
 * The same pony never plays twice in a row: with a held gaze it is hard to look at one pony two
 * times. `previous` is the last melody, the new one is always different.
 */
export function melodyFor(
  stage: number,
  previous: readonly Singer[] = [],
  random: () => number = Math.random,
): Singer[] {
  const { ponies, notes } = stages[stage];
  const make = () => {
    const melody: Singer[] = [];
    while (melody.length < notes) {
      const others = ponies.filter((pony) => pony !== melody.at(-1));
      melody.push(others[Math.floor(random() * others.length)]);
    }
    return melody;
  };
  const melody = make();
  if (melody.join() !== previous.join()) return melody;
  // The same melody with every pony replaced by the next one.
  return melody.map((pony) => ponies[(ponies.indexOf(pony) + 1) % ponies.length]);
}

export function notePath(role: Singer) {
  return `audio/sfx/repeat-pony/${role}.ogg`;
}
