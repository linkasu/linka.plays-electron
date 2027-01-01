// «Кто играет?» (docs/ideas/pony-games.md #6; owner's answers 01.01.2027 in
// openspec/changes/05-who-plays): one part of «Пони-оркестр» plays alone; 2 ponies (first four
// rounds), then 3, hold different instruments; find the one that plays. Only the sound is the
// task; after a right answer the voice names the instrument. All styles of the orchestra.

import {
  instrumentKey,
  ponyRoles,
  ponyStyles,
  type PonyRole,
  type PonyStyle,
} from "../pony-band/model";

export const whoPlaysRounds = 8;

export type WhoPlaysRound = {
  id: string;
  style: PonyStyle;
  target: PonyRole;
  /** Left to right, the target among them. */
  choices: PonyRole[];
};

/**
 * Parts that sound too much alike to tell apart by ear are never asked together: the rock
 * rhythm and lead guitars, the classic double bass and cello, the country guitar and banjo, the
 * samba drums with the cowbell or the steel drum, the reggae guitar and organ (both off the beat).
 */
const lookAlike: Record<string, [PonyRole, PonyRole][]> = {
  rock: [["chords", "lead"]],
  classic: [["bass", "keys"]],
  country: [["chords", "keys"]],
  samba: [
    ["beat", "sparkle"],
    ["beat", "lead"],
  ],
  reggae: [["chords", "keys"]],
};

export function choiceCount(roundIndex: number) {
  return roundIndex < 4 ? 2 : 3;
}

function clash(styleId: string, a: PonyRole, b: PonyRole) {
  return (lookAlike[styleId] ?? []).some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function shuffle<T>(items: T[], random: () => number) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createWhoPlaysRound(
  roundIndex: number,
  previous?: WhoPlaysRound,
  random = Math.random,
): WhoPlaysRound {
  const styles = ponyStyles.filter((s) => s.id !== previous?.style.id);
  const style = styles[Math.floor(random() * styles.length)];
  const targets = ponyRoles.filter((r) => r !== previous?.target);
  const target = targets[Math.floor(random() * targets.length)];
  const others = shuffle(
    ponyRoles.filter((r) => r !== target && !clash(style.id, r, target)),
    random,
  );
  const picked: PonyRole[] = [target];
  for (const role of others) {
    if (picked.length >= choiceCount(roundIndex)) break;
    if (picked.every((p) => !clash(style.id, p, role))) picked.push(role);
  }
  return {
    id: `who-plays:${roundIndex}:${style.id}:${target}`,
    style,
    target,
    choices: shuffle(picked, random),
  };
}

/** Voice asset naming the instrument: «Это труба!». One per instrument name. */
export function instrumentAssetId(name: string) {
  return `who-plays.is.${instrumentKey(name)}`;
}

/** Every instrument name used by the styles. */
export function allInstrumentNames() {
  return [...new Set(ponyStyles.flatMap((s) => ponyRoles.map((r) => s.instruments[r])))];
}
