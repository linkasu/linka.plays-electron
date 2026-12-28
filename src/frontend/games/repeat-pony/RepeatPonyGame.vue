<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, toRef, watch } from "vue";
import { useRouter } from "vue-router";
import GameDwellButton from "../../components/game/GameDwellButton.vue";
import GameHud from "../../components/game/GameHud.vue";
import GameResultDialog from "../../components/game/GameResultDialog.vue";
import { useGamePromptAudio } from "../../composables/useGamePromptAudio";
import { useGameSessionFor } from "../../composables/useGameSessionFor";
import { useGameTimers } from "../../composables/useGameTimers";
import { useStandardGameFeedback } from "../../composables/useStandardGameFeedback";
import { useStartPromptAudio } from "../../composables/useStartPromptAudio";
import { gameArtSrc } from "../../core/gameArt";
import { resolveMenuRoute } from "../../core/menuMode";
import { resolvePublicAssetUrl } from "../../core/publicAsset";
import { createPonyBand } from "../pony-band/band";
import { conductorArtId, ponyArtId, ponyStyles } from "../pony-band/model";
import {
  melodiesPerRound,
  melodyFor,
  nextStage,
  notePath,
  singers,
  stages,
  type Singer,
} from "./model";

const gameId = "repeat-pony";
const title = "Повтори за пони";
/** A note sounds for 1.3 s; the ponies play slowly, one after another. */
const noteMs = 1300;
/** Time to look away from the last pony before the ponies can be chosen. */
const turnMs = 1500;
/** Nobody answers: the ponies play once more, there is no other limit of time. */
const repeatAfterMs = 20000;
const partyMs = 4000;

const router = useRouter();
const {
  session,
  durationMs,
  metrics,
  recommendation,
  pauseSession,
  resumeSession,
  recordSuccess,
  recordMistake,
  startSession,
} = useGameSessionFor(gameId, {
  maxSteps: melodiesPerRound,
  overrides: { sound: true },
  finishOnMistakes: false,
});
const soundEnabled = toRef(session.settings, "sound");
const prompt = useStartPromptAudio({ gameId, soundEnabled });
const voice = useGamePromptAudio({ gameId, soundEnabled });
const feedbackAudio = useStandardGameFeedback(soundEnabled);
const { setGameTimeout, clearGameTimeout, clearGameTimers } = useGameTimers();
const running = computed(() => session.status === "running");

const style = ponyStyles[0];
const band = createPonyBand(style);
const notes = new Map(
  singers.map(({ role }) => [role, new Audio(resolvePublicAssetUrl(notePath(role)))]),
);

const stage = ref(0);
const onStage = computed(() =>
  singers.filter(({ role }) => stages[stage.value].ponies.includes(role)),
);
const phase = ref<"listen" | "turn" | "answer" | "party">("listen");
/** The pony whose note is sounding now. */
const lit = ref<Singer>();
const wrong = ref<Singer>();
const answered = ref(0);
/** Just answered: a gaze that stays on this pony is not a second answer. */
const resting = ref<Singer>();
let melody: Singer[] = [];
let mistakes = 0;
let litTimer = 0;
let idleTimer = 0;

function sound(role: Singer) {
  lit.value = role;
  clearGameTimeout(litTimer);
  litTimer = setGameTimeout(() => (lit.value = undefined), noteMs - 250);
  if (!soundEnabled.value) return;
  for (const note of notes.values()) note.pause();
  const note = notes.get(role)!;
  note.currentTime = 0;
  void note.play().catch(() => undefined);
}

function listen() {
  clearGameTimeout(idleTimer);
  phase.value = "listen";
  wrong.value = undefined;
  answered.value = 0;
  resting.value = undefined;
  melody.forEach((role, i) => setGameTimeout(() => sound(role), 400 + i * noteMs));
  setGameTimeout(
    () => {
      phase.value = "turn";
      voice.play(`${gameId}.your-turn`);
      setGameTimeout(() => {
        phase.value = "answer";
        waitForAnswer();
      }, turnMs);
    },
    400 + melody.length * noteMs,
  );
}

function waitForAnswer() {
  clearGameTimeout(idleTimer);
  idleTimer = setGameTimeout(listen, repeatAfterMs);
}

function newMelody() {
  melody = melodyFor(stage.value, melody);
  mistakes = 0;
  listen();
}

function choose(role: Singer) {
  if (!running.value || phase.value !== "answer") return;
  const expected = melody[answered.value];
  const details = {
    targetId: `${gameId}:${role}`,
    expected,
    actual: role,
    position: answered.value + 1,
    notes: melody.length,
  };
  if (role !== expected) {
    clearGameTimeout(idleTimer);
    mistakes += 1;
    phase.value = "listen";
    wrong.value = role;
    recordMistake({ ...details, isCorrect: false });
    void feedbackAudio.playMistake();
    voice.play(`${gameId}.mistake`, 300);
    setGameTimeout(listen, 2300);
    return;
  }
  sound(role);
  resting.value = role;
  answered.value += 1;
  if (answered.value < melody.length) {
    waitForAnswer();
    return;
  }
  clearGameTimeout(idleTimer);
  // The melody is over: nothing can be chosen while the last note sounds.
  phase.value = "listen";
  setGameTimeout(() => party(details), noteMs);
}

/** The melody is right: everybody on the stage plays together, as in «Пони-оркестр». */
function party(details: Record<string, unknown>) {
  phase.value = "party";
  if (soundEnabled.value)
    for (const { role } of onStage.value) void band.setRole(role, true).catch(() => undefined);
  setGameTimeout(() => {
    band.stopAll();
    phase.value = "listen";
    // Counted after the music: the last success closes the round.
    recordSuccess({ ...details, isCorrect: true });
    if (!running.value) return;
    stage.value = nextStage(stage.value, mistakes);
    setGameTimeout(newMelody, 700);
  }, partyMs);
}

function begin() {
  stage.value = 0;
  melody = [];
  lit.value = undefined;
  wrong.value = undefined;
  answered.value = 0;
  phase.value = "listen";
  setGameTimeout(newMelody, 3200);
}

function hush() {
  for (const note of notes.values()) note.pause();
}

watch(
  () => session.status,
  (status, previous) => {
    if (status === "paused") {
      prompt.cancelPending();
      voice.cancelPending();
      hush();
      band.pause();
    } else if (status === "running" && previous === "paused") band.resume();
    else if (status === "finished") {
      hush();
      band.stopAll();
    }
  },
);
watch(soundEnabled, (enabled) => {
  band.setMuted(!enabled);
  if (!enabled) hush();
});

function restart() {
  clearGameTimers();
  startSession();
  prompt.playStartPrompt();
  begin();
}

onMounted(() => {
  voice.warm();
  void band.preload(style);
  begin();
});

onUnmounted(() => {
  hush();
  band.dispose();
});
</script>

<template>
  <div class="repeat-pony">
    <GameHud
      :title="title"
      :step="session.step"
      :max-steps="session.maxSteps"
      :duration-ms="durationMs"
      :session-seconds="session.settings.sessionSeconds"
      :paused="session.status === 'paused'"
      :show-timer="false"
      @pause="pauseSession"
      @resume="resumeSession"
    />

    <main class="field" :class="{ frozen: !running }">
      <!-- A picture, not a button: it is safe to look at. -->
      <img
        class="conductor"
        :class="{ 'conductor--calls': phase === 'turn' }"
        :src="gameArtSrc(conductorArtId(style.id))"
        alt=""
      />

      <div class="ponies" :class="`ponies--${onStage.length}`">
        <GameDwellButton
          v-for="{ role, color, label } in onStage"
          :key="role"
          class="pony"
          :class="{
            'pony--lit': lit === role,
            'pony--wrong': wrong === role,
            'pony--party': phase === 'party',
          }"
          :style="{ '--pony-color': color }"
          :target-id="`${gameId}:${role}`"
          :disabled="!running || phase !== 'answer' || resting === role"
          :dwell-ms="session.settings.dwellMs"
          :hit-padding="8"
          min-height="0"
          @select="choose(role)"
        >
          <template #default>
            <div class="pony-content" :aria-label="label">
              <img class="pony-art" :src="gameArtSrc(ponyArtId(style.id, role))" alt="" />
              <span v-if="lit === role || phase === 'party'" class="note" aria-hidden="true"
                >♪</span
              >
            </div>
          </template>
        </GameDwellButton>
      </div>
    </main>

    <GameResultDialog
      :model-value="session.status === 'finished'"
      :title="title"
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
.repeat-pony {
  background: linear-gradient(#fff8ec, #f3ecff);
  block-size: 100dvh;
  overflow: hidden;
  position: relative;
}

.field {
  container-type: size;
  inset: var(--game-hud-clearance, 10.5rem) 0 0;
  position: absolute;
}

.frozen * {
  animation-play-state: paused !important;
}

.conductor {
  block-size: 60cqh;
  inline-size: 18cqw;
  inset: 20cqh auto auto 1cqw;
  object-fit: contain;
  position: absolute;
}

.conductor--calls {
  animation: hop 500ms ease-in-out infinite alternate;
}

.ponies {
  display: grid;
  gap: 5cqh 4cqw;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  inset: 3cqh 3cqw 4cqh 21cqw;
  position: absolute;
}

.ponies--2,
.ponies--3 {
  align-content: center;
  grid-auto-rows: 72cqh;
}

.ponies--3 {
  gap: 3cqw;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.ponies--4 {
  grid-template-rows: repeat(2, minmax(0, 1fr));
}

.pony {
  min-block-size: 0;
}

.pony :deep(.dwell-button) {
  background: color-mix(in srgb, var(--pony-color) 12%, #fffdf8) !important;
  block-size: 100%;
  border: 0.25rem solid color-mix(in srgb, var(--pony-color) 40%, transparent) !important;
  border-radius: 4cqh !important;
  padding: 1cqh !important;
  transition:
    background 200ms ease,
    border-color 200ms ease;
}

/* Bright while they play and cannot be chosen yet. */
.pony :deep(.v-card--disabled > *) {
  opacity: 1;
}

.pony--lit :deep(.dwell-button),
.pony--party :deep(.dwell-button) {
  background: color-mix(in srgb, var(--pony-color) 55%, #fffdf8) !important;
  border-color: var(--pony-color) !important;
  box-shadow: 0 0 2rem var(--pony-color) !important;
}

.pony-content {
  block-size: 100%;
  inline-size: 100%;
  position: relative;
}

.pony-art {
  block-size: 100%;
  inline-size: 100%;
  object-fit: contain;
}

.pony--lit .pony-art {
  animation: play 350ms ease-in-out infinite alternate;
}

.pony--party .pony-art {
  animation: hop 500ms ease-in-out infinite alternate;
}

.pony--wrong {
  animation: shake 400ms ease-in-out;
}

.note {
  color: #4a2f7a;
  font-size: 14cqh;
  font-weight: 800;
  inset: 0 4% auto auto;
  line-height: 1;
  position: absolute;
}

@keyframes play {
  to {
    transform: scale(1.06) rotate(3deg);
  }
}

@keyframes hop {
  to {
    transform: translateY(-4%);
  }
}

@keyframes shake {
  25% {
    transform: translateX(-1cqw);
  }
  75% {
    transform: translateX(1cqw);
  }
}

@media (prefers-reduced-motion: reduce) {
  .conductor--calls,
  .pony--lit .pony-art,
  .pony--party .pony-art,
  .pony--wrong {
    animation: none;
  }
}
</style>
