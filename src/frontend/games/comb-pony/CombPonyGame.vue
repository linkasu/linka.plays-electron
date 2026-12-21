<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, toRef } from "vue";
import { useRouter } from "vue-router";
import GameHud from "../../components/game/GameHud.vue";
import GameResultDialog from "../../components/game/GameResultDialog.vue";
import { useGamePromptAudio } from "../../composables/useGamePromptAudio";
import { useGameSessionFor } from "../../composables/useGameSessionFor";
import { useGazePointer } from "../../composables/useGazePointer";
import { useStartPromptAudio } from "../../composables/useStartPromptAudio";
import { gameArtSrc } from "../../core/gameArt";
import { resolveMenuRoute } from "../../core/menuMode";
import { disposeCombPonyAudio, playKnotNote, playPonyDoneMelody, warmCombPonyAudio } from "./audio";
import { allDone, combKnots, combNeedMs, partDone, type Knot, type Point } from "./model";
import { combPonies, type CombPony } from "./ponies";

// «Причеши пони»: one big pony at a time with a tangled mane and tail. The comb follows the
// gaze; locks under it untangle with a soft note and sparkles. Mane, then (or before) the tail;
// when the pony is all combed she is happy and the next pony comes. Endless, no score.

type Phase = "enter" | "combing" | "happy";
type Sparkle = Point & { age: number; color: string };

const enterSeconds = 0.9;
const happySeconds = 3.2;
const fadeSeconds = 0.4;

const router = useRouter();
const canvasRef = ref<HTMLCanvasElement>();
const { pointer } = useGazePointer();
const {
  session,
  durationMs,
  metrics,
  recommendation,
  pauseSession,
  resumeSession,
  recordEvent,
  recordSuccess,
  startSession,
} = useGameSessionFor("comb-pony", {
  maxSteps: combPonies.length,
  overrides: {
    preset: "gentle",
    targetScale: 1.5,
    motionSpeed: 0.5,
    distractors: "none",
    hints: "high",
    sound: true,
  },
  finishOnMaxSteps: false,
  finishOnMistakes: false,
});
const soundEnabled = toRef(session.settings, "sound");
useStartPromptAudio({ gameId: "comb-pony", soundEnabled });
const voice = useGamePromptAudio({
  gameId: "comb-pony",
  soundEnabled,
  warmAssetIds: ["comb-pony.tail", "comb-pony.done"],
});

const resultVisible = computed(() => session.status === "finished");
const ponyIndex = ref(0);
const pony = computed<CombPony>(() => combPonies[ponyIndex.value % combPonies.length]);
const knots = reactive<Knot[]>([]);
/** When each combed lock finished, to fade it out. */
const doneAt = new Map<string, number>();
const sparkles = reactive<Sparkle[]>([]);
const phase = ref<Phase>("enter");
let phaseAge = 0;
let notesPlayed = 0;
let tailAnnounced = false;
let comb: Point | undefined;

const pictures = new Map<string, HTMLImageElement>();
function picture(artId: string) {
  let image = pictures.get(artId);
  if (!image) {
    image = new Image();
    image.src = gameArtSrc(artId);
    pictures.set(artId, image);
  }
  return image;
}

let ctx: CanvasRenderingContext2D | undefined;
let frame = 0;
let lastTime = performance.now();
let clock = 0;

function resizeCanvas() {
  const canvas = canvasRef.value;
  if (!canvas) return;
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(window.innerWidth * ratio);
  canvas.height = Math.round(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx = canvas.getContext("2d") ?? undefined;
  ctx?.setTransform(ratio, 0, 0, ratio, 0, 0);
  // After a video driver failure the recoloured locks are blank too: paint them again.
  tintedTangles.clear();
}

function hudClearance() {
  const value = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue("--game-hud-clearance"),
  );
  return Number.isFinite(value) ? value : window.innerHeight * 0.14;
}

/** The pony: as big as the space under the top bar allows, in the middle. */
function ponyRect() {
  const top = hudClearance() + 8;
  const size = Math.max(1, Math.min(window.innerHeight - top - 8, window.innerWidth * 0.72));
  let x = (window.innerWidth - size) / 2;
  if (phase.value === "enter") {
    const t = Math.min(1, phaseAge / enterSeconds);
    x += (1 - (1 - (1 - t) ** 3)) * window.innerWidth * 0.7;
  }
  let y = top + (window.innerHeight - top - size) / 2;
  if (phase.value === "happy") y -= Math.abs(Math.sin(phaseAge * 6)) * size * 0.04;
  return { x, y, size };
}

function knotPixels(knot: Knot) {
  const rect = ponyRect();
  return { x: rect.x + knot.x * rect.size, y: rect.y + knot.y * rect.size };
}

function loadPony(index: number) {
  ponyIndex.value = index;
  knots.splice(
    0,
    knots.length,
    ...pony.value.knots.map((k, i) => ({ id: `${pony.value.id}:${i}`, progress: 0, ...k })),
  );
  doneAt.clear();
  notesPlayed = 0;
  tailAnnounced = false;
  phase.value = "enter";
  phaseAge = 0;
  picture(pony.value.artId);
  picture(combPonies[(index + 1) % combPonies.length].artId);
  for (let t = 0; t < tangleCount; t++) picture(`comb-pony/tangle-${t + 1}`);
}

function addSparkles(point: Point, color: string, count = 6) {
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random();
    const distance = 10 + Math.random() * 30;
    sparkles.push({
      x: point.x + Math.cos(angle) * distance,
      y: point.y + Math.sin(angle) * distance,
      age: 0,
      color,
    });
  }
  if (sparkles.length > 80) sparkles.splice(0, sparkles.length - 80);
}

function updateCombing(deltaMs: number) {
  if (!pointer.value.valid) {
    comb = undefined;
    return;
  }
  const target = { x: pointer.value.x, y: pointer.value.y };
  comb = comb
    ? { x: comb.x + (target.x - comb.x) * 0.35, y: comb.y + (target.y - comb.y) * 0.35 }
    : target;
  const rect = ponyRect();
  const finished = combKnots(
    knots,
    target,
    rect.size * 0.09,
    deltaMs,
    combNeedMs(session.settings.dwellMs),
    knotPixels,
  );
  for (const knot of finished) {
    doneAt.set(knot.id, clock);
    addSparkles(knotPixels(knot), "#fff6b0");
    void playKnotNote(session.settings.sound, notesPlayed++);
    recordEvent("target-click", { targetId: knot.id, part: knot.part, pony: pony.value.id });
  }
  if (!finished.length) return;
  if (allDone(knots)) {
    phase.value = "happy";
    phaseAge = 0;
    recordSuccess({ targetId: `comb-pony:${pony.value.id}` });
    void playPonyDoneMelody(session.settings.sound);
    voice.play("comb-pony.done", 250);
    for (const knot of knots) addSparkles(knotPixels(knot), "#ffffff", 3);
  } else if (!tailAnnounced && partDone(knots, "mane")) {
    tailAnnounced = true;
    voice.play("comb-pony.tail", 300);
  }
}

function update(delta: number) {
  phaseAge += delta;
  if (phase.value === "enter" && phaseAge >= enterSeconds) {
    phase.value = "combing";
    phaseAge = 0;
  } else if (phase.value === "combing") {
    updateCombing(delta * 1000);
  } else if (phase.value === "happy" && phaseAge >= happySeconds) {
    loadPony(ponyIndex.value + 1);
  }
  for (let i = sparkles.length - 1; i >= 0; i--) {
    sparkles[i].age += delta;
    if (sparkles[i].age > 0.9) sparkles.splice(i, 1);
  }
}

function drawBackground(context: CanvasRenderingContext2D) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const sky = context.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#e9f6ff");
  sky.addColorStop(0.62, "#fdf7ec");
  sky.addColorStop(1, "#e6f5d6");
  context.fillStyle = sky;
  context.fillRect(0, 0, w, h);
  context.fillStyle = "#cfeab4";
  context.beginPath();
  context.ellipse(w / 2, h * 1.02, w * 0.75, h * 0.2, 0, 0, Math.PI * 2);
  context.fill();
}

const tangleCount = 4;
const tintedTangles = new Map<string, HTMLCanvasElement>();

/**
 * A tangled lock picture (drawn light grey) recoloured into the pony's hair colour: multiply
 * keeps the dark outline and the strokes, then the picture's own shape cuts the colour out.
 */
function tangleSprite(index: number, color: string) {
  const key = `${index}:${color}`;
  const ready = tintedTangles.get(key);
  if (ready) return ready;
  const image = picture(`comb-pony/tangle-${index + 1}`);
  if (!image.complete || image.naturalWidth === 0) return undefined;
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const c = canvas.getContext("2d");
  if (!c) return undefined;
  c.drawImage(image, 0, 0);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = color;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(image, 0, 0);
  tintedTangles.set(key, canvas);
  return canvas;
}

/** A tangled lock on the mane or tail. It shrinks and fades as it is combed. */
function drawKnot(context: CanvasRenderingContext2D, knot: Knot, size: number) {
  const finishedAt = doneAt.get(knot.id);
  const fade = finishedAt === undefined ? 0 : Math.min(1, (clock - finishedAt) / fadeSeconds);
  if (fade >= 1) return;
  const index = Math.floor((knot.x * 31 + knot.y * 17) * 10) % tangleCount;
  const sprite = tangleSprite(index, pony.value.hair);
  if (!sprite) return;
  const point = knotPixels(knot);
  const s = size * 2.6 * (1 - knot.progress * 0.45) * (1 - fade * 0.5);
  const sway = Math.sin(clock * 2 + knot.x * 10) * 0.08 + ((index * 1.3) % 1) - 0.5;
  context.save();
  context.globalAlpha = 1 - fade;
  context.translate(point.x, point.y);
  context.rotate(sway);
  context.drawImage(sprite, -s / 2, -s / 2, s, s);
  context.restore();
}

function drawComb(context: CanvasRenderingContext2D, point: Point, size: number) {
  const w = size * 0.22;
  const h = size * 0.07;
  context.save();
  context.translate(point.x, point.y);
  context.rotate(-0.35 + Math.sin(clock * 6) * 0.06);
  context.lineWidth = Math.max(2, size * 0.008);
  context.strokeStyle = "#5a2a46";
  context.fillStyle = "#ff8fc3";
  // Teeth.
  for (let i = 0; i <= 8; i++) {
    const x = -w / 2 + (i / 8) * w;
    context.beginPath();
    context.roundRect(x - h * 0.12, 0, h * 0.24, h * 1.2, h * 0.1);
    context.fill();
    context.stroke();
  }
  // Spine.
  context.beginPath();
  context.roundRect(-w / 2 - h * 0.2, -h * 0.55, w + h * 0.4, h * 0.75, h * 0.35);
  context.fill();
  context.stroke();
  context.restore();
}

function drawSparkle(context: CanvasRenderingContext2D, sparkle: Sparkle, size: number) {
  const t = sparkle.age / 0.9;
  const r = size * 0.03 * (1 - t * 0.4);
  context.save();
  context.globalAlpha = 1 - t;
  context.fillStyle = sparkle.color;
  context.strokeStyle = "#f2b600";
  context.lineWidth = 1.5;
  context.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rr = i % 2 === 0 ? r : r * 0.4;
    context.lineTo(sparkle.x + Math.cos(a) * rr, sparkle.y - t * 20 + Math.sin(a) * rr);
  }
  context.closePath();
  context.fill();
  context.stroke();
  context.restore();
}

function draw(context: CanvasRenderingContext2D) {
  drawBackground(context);
  const rect = ponyRect();
  const image = picture(pony.value.artId);
  if (image.complete && image.naturalWidth > 0)
    context.drawImage(image, rect.x, rect.y, rect.size, rect.size);
  const knotSize = rect.size * 0.075;
  for (const knot of knots) drawKnot(context, knot, knotSize);
  for (const sparkle of sparkles) drawSparkle(context, sparkle, rect.size);
  if (comb && phase.value === "combing") drawComb(context, comb, rect.size);
}

function tick(now: number) {
  const delta =
    session.status === "running" ? Math.min(0.05, Math.max(0, (now - lastTime) / 1000)) : 0;
  lastTime = now;
  clock += delta;
  if (session.status === "running") update(delta);
  if (ctx) draw(ctx);
  frame = requestAnimationFrame(tick);
}

function restart() {
  startSession();
  loadPony(0);
}

onMounted(async () => {
  await nextTick();
  resizeCanvas();
  loadPony(0);
  window.addEventListener("resize", resizeCanvas);
  warmCombPonyAudio(session.settings.sound);
  voice.warm();
  lastTime = performance.now();
  frame = requestAnimationFrame(tick);
});

onUnmounted(() => {
  window.removeEventListener("resize", resizeCanvas);
  cancelAnimationFrame(frame);
  voice.cancelPending();
  disposeCombPonyAudio();
});
</script>

<template>
  <div class="comb-pony-shell">
    <canvas ref="canvasRef" class="comb-pony-canvas" aria-label="Пони с лохматой гривой" />
    <GameHud
      title="Причеши пони"
      :step="session.step"
      :max-steps="session.maxSteps"
      :duration-ms="durationMs"
      :session-seconds="session.settings.sessionSeconds"
      :paused="session.status === 'paused'"
      :show-progress="false"
      :show-timer="false"
      @pause="pauseSession"
      @resume="resumeSession"
    />
    <GameResultDialog
      :model-value="resultVisible"
      title="Причеши пони"
      :score="session.score"
      :mistakes="session.mistakes"
      :duration-ms="durationMs"
      :metrics="metrics"
      :recommendation="recommendation"
      @menu="router.push(resolveMenuRoute())"
      @restart="restart"
    />
  </div>
</template>

<style scoped>
.comb-pony-shell {
  background: #fdf7ec;
  block-size: 100vh;
  inline-size: 100vw;
  overflow: hidden;
  position: relative;
}

.comb-pony-canvas {
  display: block;
  inset: 0;
  position: absolute;
}
</style>
