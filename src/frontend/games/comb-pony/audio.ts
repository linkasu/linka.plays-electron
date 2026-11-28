import { disposeSoftPiano, playSoftPianoMelody, warmSoftPiano } from "../../core/softPiano";

// Every untangled lock rings the next note of a pentatonic scale, so combing a whole mane
// plays a little rising tune. Quiet, slow, and silent if audio is unavailable.
const scale = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81];

function frequency(note: number) {
  return 440 * 2 ** ((note - 69) / 12);
}

export function warmCombPonyAudio(enabled: boolean) {
  warmSoftPiano(enabled, scale);
}

export function playKnotNote(enabled: boolean, index: number) {
  const note = scale[Math.min(index, scale.length - 1)];
  return playSoftPianoMelody(
    enabled,
    {
      notesToLoad: scale,
      sampled: [{ note, at: 0, duration: 0.9, velocity: 24 }],
      fallback: [{ frequency: frequency(note), at: 0, duration: 0.9, peak: 0.02 }],
      lengthSeconds: 0.9,
    },
    { overlap: true },
  );
}

export function playPonyDoneMelody(enabled: boolean) {
  const notes = [67, 72, 76, 79];
  return playSoftPianoMelody(
    enabled,
    {
      notesToLoad: scale,
      sampled: notes.map((note, i) => ({ note, at: i * 0.18, duration: 1.2, velocity: 26 })),
      fallback: notes.map((note, i) => ({
        frequency: frequency(note),
        at: i * 0.18,
        duration: 1.2,
        peak: 0.02,
      })),
      lengthSeconds: 1.8,
    },
    { overlap: true },
  );
}

export function disposeCombPonyAudio() {
  disposeSoftPiano();
}
