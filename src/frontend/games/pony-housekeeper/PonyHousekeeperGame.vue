<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, toRef } from "vue";
import { useRouter } from "vue-router";
import GameDwellButton from "../../components/game/GameDwellButton.vue";
import GameHud from "../../components/game/GameHud.vue";
import GameResultDialog from "../../components/game/GameResultDialog.vue";
import { useGamePromptAudio } from "../../composables/useGamePromptAudio";
import { useGameSessionFor } from "../../composables/useGameSessionFor";
import { useStartPromptAudio } from "../../composables/useStartPromptAudio";
import { gameArtSrc } from "../../core/gameArt";
import { resolveMenuRoute } from "../../core/menuMode";
import {
  canStart,
  choreDone,
  chorePhraseAssetId,
  choreTodo,
  freshStates,
  guests,
  roomDone,
  rooms,
  totalChores,
  type Chore,
  type ChoreState,
  type PonyPose,
} from "./model";

const walkMs = 1300;
const workMs = 2200;
const celebrateMs = 3200;
/** After a room is done: the pony is happy, «Всё сделано!», then the next room opens. */
const nextRoomMs = 4200;

const router = useRouter();
const {
  session,
  durationMs,
  metrics,
  recommendation,
  pauseSession,
  resumeSession,
  finishSession,
  recordSuccess,
  startSession,
} = useGameSessionFor("pony-housekeeper", {
  maxSteps: totalChores,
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
useStartPromptAudio({ gameId: "pony-housekeeper", soundEnabled });
const voice = useGamePromptAudio({
  gameId: "pony-housekeeper",
  soundEnabled,
  warmAssetIds: [
    ...rooms[0].chores.map((c) => chorePhraseAssetId(c.id)),
    "pony-housekeeper.all-done",
  ],
});

const roomIndex = ref(0);
const room = computed(() => rooms[roomIndex.value]);
const states = reactive<Record<string, ChoreState>>(freshStates(rooms[0]));
/** A new room: the pony appears at the start without walking across. */
const teleport = ref(false);
const guestsVisible = computed(() => room.value.id === "evening" && states.door === "done");
const pony = reactive({
  x: rooms[0].ponyStartX,
  bottom: rooms[0].ponyBottom,
  facing: "right" as "left" | "right",
  pose: "stand" as PonyPose,
  happy: false,
});
const resultVisible = computed(() => session.status === "finished");
const timers: number[] = [];

function later(ms: number, action: () => void) {
  timers.push(window.setTimeout(action, ms));
}

function clearTimers() {
  for (const timer of timers.splice(0)) window.clearTimeout(timer);
}

function doChore(chore: Chore) {
  if (session.status !== "running" || !canStart(states, chore.id)) return;
  states[chore.id] = "doing";
  pony.facing = chore.ponyX < pony.x ? "left" : "right";
  pony.x = chore.ponyX;
  pony.bottom = chore.ponyBottom;
  later(walkMs, () => {
    pony.facing = chore.facing;
    pony.pose = chore.pose;
  });
  later(walkMs + workMs, () => {
    states[chore.id] = "done";
    pony.pose = "stand";
    recordSuccess({ targetId: `pony-housekeeper:${chore.id}`, room: room.value.id });
    voice.play(chorePhraseAssetId(chore.id), 0);
    if (!roomDone(states)) return;
    pony.happy = true;
    later(1800, () => voice.play("pony-housekeeper.all-done", 0));
    if (roomIndex.value >= rooms.length - 1)
      later(1800 + celebrateMs, () => finishSession("max-steps"));
    else later(nextRoomMs, () => openRoom(roomIndex.value + 1));
  });
}

function resetPony() {
  teleport.value = true;
  Object.assign(pony, {
    x: room.value.ponyStartX,
    bottom: room.value.ponyBottom,
    facing: "right",
    pose: "stand",
    happy: false,
  });
  requestAnimationFrame(() => requestAnimationFrame(() => (teleport.value = false)));
}

function openRoom(index: number) {
  roomIndex.value = index;
  for (const key of Object.keys(states)) delete states[key];
  Object.assign(states, freshStates(room.value));
  resetPony();
  preload(index);
}

/** Load the pictures of a room (and the next one) ahead: no blank frame when something changes. */
function preload(index: number) {
  for (const r of rooms.slice(index, index + 2)) {
    new Image().src = gameArtSrc(r.background);
    for (const c of r.chores) {
      new Image().src = gameArtSrc(choreTodo(c.id));
      new Image().src = gameArtSrc(choreDone(c.id));
    }
  }
}

function objectStyle(chore: Chore) {
  // The pictures are square; the scene is 16:9, so a square is 16/9 taller in scene height.
  const height = chore.width * (16 / 9);
  return {
    left: `${(chore.x - chore.width / 2) * 100}%`,
    top: `${(chore.bottom - height) * 100}%`,
    width: `${chore.width * 100}%`,
    height: `${height * 100}%`,
  };
}

const ponyWidth = 0.26;
const ponyStyle = computed(() => {
  const height = ponyWidth * (16 / 9);
  return {
    "left": `${(pony.x - ponyWidth / 2) * 100}%`,
    "top": `${(pony.bottom - height) * 100}%`,
    "width": `${ponyWidth * 100}%`,
    "height": `${height * 100}%`,
    "--walk-ms": `${walkMs}ms`,
  };
});

const sceneStyle = computed(() => ({
  backgroundImage: `url("${gameArtSrc(room.value.background)}")`,
}));

function restart() {
  clearTimers();
  openRoom(0);
  startSession();
}

onMounted(() => {
  voice.warm();
  preload(0);
  for (const pose of ["wash", "water", "kettle", "sweep", "wipe", "basket", "tray"])
    new Image().src = gameArtSrc(`pony-housekeeper/pony-${pose}`);
  for (const guest of guests) new Image().src = gameArtSrc(guest);
});

onUnmounted(() => {
  clearTimers();
  voice.cancelPending();
});
</script>

<template>
  <div class="housekeeper-shell">
    <GameHud
      title="Пони-хозяйка"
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

    <div :key="room.id" class="scene" :style="sceneStyle" role="img" :aria-label="room.title">
      <GameDwellButton
        v-for="chore in room.chores"
        :key="chore.id"
        :class="['chore', `chore--${states[chore.id]}`]"
        :style="objectStyle(chore)"
        :target-id="`pony-housekeeper:${chore.id}`"
        :disabled="session.status !== 'running' || !canStart(states, chore.id)"
        :dwell-ms="session.settings.dwellMs"
        :hit-padding="16"
        min-height="0"
        color="transparent"
        @select="doChore(chore)"
      >
        <template #default>
          <img
            class="chore-art"
            :src="
              gameArtSrc(states[chore.id] === 'done' ? choreDone(chore.id) : choreTodo(chore.id))
            "
            alt=""
          />
          <span v-if="states[chore.id] === 'doing'" class="sparkles" aria-hidden="true">
            <span v-for="n in 5" :key="n" class="sparkle" :style="{ '--n': n }">✦</span>
          </span>
        </template>
      </GameDwellButton>

      <div v-if="guestsVisible" class="guests" aria-label="Пришли гости">
        <img
          v-for="(guest, i) in guests"
          :key="guest"
          class="guest"
          :style="{ '--i': i }"
          :src="gameArtSrc(guest)"
          alt=""
        />
      </div>

      <img
        :class="[
          'pony',
          `pony--${pony.facing}`,
          {
            'pony--happy': pony.happy,
            'pony--working': pony.pose !== 'stand',
            'pony--teleport': teleport,
          },
        ]"
        :style="ponyStyle"
        :src="gameArtSrc(`pony-housekeeper/pony-${pony.pose}`)"
        alt="Пони-хозяйка"
      />
    </div>

    <GameResultDialog
      :model-value="resultVisible"
      title="Пони-хозяйка"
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
.housekeeper-shell {
  background: #f6efe2;
  block-size: 100vh;
  inline-size: 100vw;
  overflow: hidden;
  position: relative;
}

/* The kitchen: 16:9, as large as fits under the top bar. */
.scene {
  aspect-ratio: 16 / 9;
  background-position: center;
  background-size: cover;
  border-radius: clamp(0.75rem, 2vmin, 1.5rem);
  box-shadow: 0 0.5rem 1.5rem rgb(0 0 0 / 12%);
  inline-size: min(
    calc(100vw - 2rem),
    calc((100dvh - var(--game-hud-clearance, 10.5rem) - 1.5rem) * 16 / 9)
  );
  inset-block-start: calc(var(--game-hud-clearance, 10.5rem) + 0.5rem);
  inset-inline-start: 50%;
  overflow: hidden;
  position: absolute;
  translate: -50% 0;
}

.chore {
  position: absolute;
}

.chore :deep(.dwell-button) {
  background: transparent !important;
  box-shadow: none !important;
  padding: 0 !important;
}

.chore :deep(.v-card--disabled > *) {
  opacity: 1;
}

.chore-art {
  block-size: 100%;
  inline-size: 100%;
  object-fit: contain;
}

/* What still needs doing breathes gently, so the eye finds it. */
.chore--todo .chore-art {
  animation: needs-doing 1.8s ease-in-out infinite alternate;
}

@keyframes needs-doing {
  to {
    filter: drop-shadow(0 0 0.6rem rgb(255 196 0 / 85%));
    transform: scale(1.04);
  }
}

.sparkles {
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.sparkle {
  animation: sparkle 1.1s ease-in-out infinite;
  animation-delay: calc(var(--n) * 0.2s);
  color: #ffd21f;
  font-size: clamp(1.25rem, 3.5vmin, 2.5rem);
  inset-block-start: calc(10% + var(--n) * 13%);
  inset-inline-start: calc(var(--n) * 17% - 5%);
  position: absolute;
  text-shadow: 0 0 0.4rem #fff;
}

@keyframes sparkle {
  0%,
  100% {
    opacity: 0;
    transform: scale(0.4);
  }
  50% {
    opacity: 1;
    transform: scale(1.1);
  }
}

.pony {
  object-fit: contain;
  pointer-events: none;
  position: absolute;
  transition:
    left var(--walk-ms) ease-in-out,
    top var(--walk-ms) ease-in-out;
}

.pony--teleport {
  transition: none;
}

/* Guests come in through the door and stand by the table. */
.guests {
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.guest {
  animation: guest-in 1.2s ease-out both;
  animation-delay: calc(var(--i) * 0.35s);
  block-size: 30%;
  inset-block-end: 2%;
  inset-inline-start: calc(30% + var(--i) * 9%);
  object-fit: contain;
  position: absolute;
  transform: scaleX(-1);
}

@keyframes guest-in {
  from {
    opacity: 0;
    translate: 60% 0;
  }
}

.scene {
  animation: room-in 0.6s ease-out;
}

@keyframes room-in {
  from {
    opacity: 0;
  }
}

.pony--left {
  transform: scaleX(-1);
}

.pony--working {
  animation: working 0.45s ease-in-out infinite alternate;
}

.pony--happy {
  animation: happy 0.5s ease-in-out infinite alternate;
}

@keyframes working {
  to {
    rotate: 3deg;
  }
}

@keyframes happy {
  to {
    translate: 0 -6%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .chore--todo .chore-art,
  .pony--working,
  .pony--happy,
  .sparkle {
    animation: none;
  }
}
</style>
