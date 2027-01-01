export type SoundSourceHintState = "hidden" | "revealed";

export type SoundSourceHintEvent = "new-round" | "mistake" | "hint-requested";

export function advanceSoundSourceHint(
  state: SoundSourceHintState,
  event: SoundSourceHintEvent,
): SoundSourceHintState {
  if (event === "new-round") return "hidden";
  if (event === "mistake" || event === "hint-requested") return "revealed";
  return state;
}

export type SoundSource = {
  id: string;
  wordId?: string;
  /** Our own drawing, for sources without a word picture. */
  artId?: string;
  title: string;
  /** «Так звучат часы», not «звучит». */
  plural?: boolean;
  soundLabel: string;
  icon: string;
  visual?: string;
  accent: string;
  wash: string;
  soundPath: string;
  cueMs: number;
  volume: number;
};

export type SoundRound = {
  roundId: string;
  target: SoundSource;
  choices: SoundSource[];
};

export const soundSources: SoundSource[] = [
  {
    id: "shell",
    wordId: "shell",
    title: "Ракушка",
    soundLabel: "морская волна",
    icon: "mdi-waves",
    visual: "🐚",
    accent: "#5ab8c8",
    wash: "#ddfbff",
    soundPath: "/audio/sfx/sound-source/shell-wave.mp3",
    cueMs: 3300,
    volume: 0.38,
  },
  {
    id: "bell",
    wordId: "bell",
    title: "Колокольчик",
    soundLabel: " звон",
    icon: "mdi-bell-outline",
    accent: "#f0b64a",
    wash: "#fff1c8",
    soundPath: "/audio/sfx/sound-source/bell.mp3",
    cueMs: 2600,
    volume: 0.32,
  },
  {
    id: "bird",
    wordId: "bird",
    title: "Птичка",
    soundLabel: "лёгкая песня",
    icon: "mdi-bird",
    accent: "#8dbb5d",
    wash: "#eef8d8",
    soundPath: "/audio/sfx/sound-source/bird.mp3",
    cueMs: 1200,
    volume: 0.34,
  },
  {
    id: "stream",
    title: "Ручей",
    soundLabel: " вода",
    artId: "sound-source/stream",
    icon: "mdi-water",
    accent: "#6b9dec",
    wash: "#e5f0ff",
    soundPath: "/audio/sfx/sound-source/stream.mp3",
    cueMs: 3200,
    volume: 0.36,
  },
  {
    id: "leaf",
    wordId: "leaf",
    title: "Лист",
    soundLabel: "шорох листа",
    icon: "mdi-leaf",
    accent: "#68b78d",
    wash: "#e4f8ec",
    soundPath: "/audio/sfx/sound-source/leaf.mp3",
    cueMs: 2600,
    volume: 0.32,
  },
  {
    id: "speaker",
    title: "Динамик",
    soundLabel: "музыка",
    artId: "sound-source/speaker",
    icon: "mdi-speaker",
    accent: "#b28be8",
    wash: "#f2e9ff",
    soundPath: "/audio/sfx/sound-source/speaker.mp3",
    cueMs: 2900,
    volume: 0.28,
  },
  {
    id: "drum",
    wordId: "drum",
    title: "Барабан",
    soundLabel: "стук барабана",
    icon: "mdi-music",
    accent: "#e0705a",
    wash: "#ffe9e2",
    soundPath: "/audio/sfx/sound-source/drum.mp3",
    cueMs: 2850,
    volume: 0.34,
  },
  {
    id: "dog",
    wordId: "dog",
    title: "Собака",
    soundLabel: "лай",
    icon: "mdi-dog",
    accent: "#c08a55",
    wash: "#fbeeda",
    soundPath: "/audio/sfx/sound-source/dog.mp3",
    cueMs: 1450,
    volume: 0.3,
  },
  {
    id: "cat",
    wordId: "cat",
    title: "Кошка",
    soundLabel: "мяуканье",
    icon: "mdi-cat",
    accent: "#e59a4c",
    wash: "#fff0dc",
    soundPath: "/audio/sfx/sound-source/cat.mp3",
    cueMs: 2050,
    volume: 0.32,
  },
  {
    id: "cow",
    wordId: "cow",
    title: "Корова",
    soundLabel: "мычание",
    icon: "mdi-cow",
    accent: "#8f9aa8",
    wash: "#eef1f5",
    soundPath: "/audio/sfx/sound-source/cow.mp3",
    cueMs: 1850,
    volume: 0.32,
  },
  {
    id: "train",
    wordId: "train",
    title: "Поезд",
    soundLabel: "гудок и стук колёс",
    icon: "mdi-train",
    accent: "#5c86c9",
    wash: "#e4edfb",
    soundPath: "/audio/sfx/sound-source/train.mp3",
    cueMs: 3400,
    volume: 0.3,
  },
  {
    id: "clock",
    wordId: "clock",
    title: "Часы",
    plural: true,
    soundLabel: "тиканье",
    icon: "mdi-clock-outline",
    accent: "#4f9f8f",
    wash: "#e0f5f0",
    soundPath: "/audio/sfx/sound-source/clock.mp3",
    cueMs: 3100,
    volume: 0.36,
  },
];

/** Soft noises that are hard to tell apart by ear are never on the screen together. */
export const soundAlikeSources: [string, string][] = [
  ["shell", "stream"],
  ["shell", "leaf"],
  ["stream", "leaf"],
];

export function soundsAlike(a: string, b: string) {
  return soundAlikeSources.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function shuffle<T>(items: readonly T[], random: () => number) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createSoundOrder(random = Math.random) {
  return shuffle(soundSources, random);
}

/** Two choices in the first three rounds, then three, then four. */
export function createSoundRound(
  step: number,
  order: readonly SoundSource[],
  random = Math.random,
): SoundRound {
  const count = Math.min(4, 2 + Math.floor(step / 3));
  const target = order[step % order.length];
  const choices = [target];
  for (const source of shuffle(soundSources, random)) {
    if (choices.length >= count) break;
    if (choices.every((other) => other.id !== source.id && !soundsAlike(other.id, source.id)))
      choices.push(source);
  }
  return { roundId: `sound-source-${step}`, target, choices: shuffle(choices, random) };
}
