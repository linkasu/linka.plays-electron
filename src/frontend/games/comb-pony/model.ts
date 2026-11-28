// «Причеши пони» (owner chose idea 2 from docs/ideas/pony-games.md): a big pony with a tangled
// mane and tail. The child moves their gaze along the mane; every lock under the comb untangles.
// Nothing can go wrong: locks only ever get combed, there is no timer and no score.

export type HairPart = "mane" | "tail";

export type Knot = {
  id: string;
  part: HairPart;
  /** Centre in fractions of the pony picture (x of its width, y of its height). */
  x: number;
  y: number;
  /** 0 → tangled, 1 → combed. */
  progress: number;
};

export type Point = { x: number; y: number };

/**
 * Comb the locks near the gaze point. `toPixels` places a lock on the screen; a lock within
 * `radius` pixels gathers combing time and is combed after `needMs`. Returns the locks that
 * became combed during this step, in the order they finished.
 */
export function combKnots(
  knots: Knot[],
  gaze: Point,
  radius: number,
  deltaMs: number,
  needMs: number,
  toPixels: (knot: Knot) => Point,
) {
  const finished: Knot[] = [];
  for (const knot of knots) {
    if (knot.progress >= 1) continue;
    const point = toPixels(knot);
    if (Math.hypot(point.x - gaze.x, point.y - gaze.y) > radius) continue;
    knot.progress = Math.min(1, knot.progress + deltaMs / Math.max(1, needMs));
    if (knot.progress >= 1) finished.push(knot);
  }
  return finished;
}

export function partDone(knots: Knot[], part: HairPart) {
  return knots.filter((knot) => knot.part === part).every((knot) => knot.progress >= 1);
}

export function allDone(knots: Knot[]) {
  return knots.every((knot) => knot.progress >= 1);
}

/** Combing time per lock: a third of the dwell time, but never a flick or a long stare. */
export function combNeedMs(dwellMs: number) {
  return Math.min(600, Math.max(200, dwellMs * 0.3));
}
