<script setup lang="ts">
import { computed, onMounted, ref, toRef, watch } from "vue";
import { useRouter } from "vue-router";
import GameDwellButton from "../../components/game/GameDwellButton.vue";
import GameHud from "../../components/game/GameHud.vue";
import GameResultDialog from "../../components/game/GameResultDialog.vue";
import { useGamePromptAudio } from "../../composables/useGamePromptAudio";
import { useGameSessionFor } from "../../composables/useGameSessionFor";
import { useGameTimers } from "../../composables/useGameTimers";
import { useStandardGameFeedback } from "../../composables/useStandardGameFeedback";
import { useStartPromptAudio } from "../../composables/useStartPromptAudio";
import { resolveMenuRoute } from "../../core/menuMode";
import { resolvePublicAssetUrl } from "../../core/publicAsset";
import { needs, roundNeeds, scenesPerRound, type Need } from "./model";

const gameId = "pony-wants";
const title = "Что хочет пони?";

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
  maxSteps: scenesPerRound,
  overrides: { sound: true },
  finishOnMistakes: false,
});
const soundEnabled = toRef(session.settings, "sound");
const prompt = useStartPromptAudio({ gameId, soundEnabled });
const voice = useGamePromptAudio({ gameId, soundEnabled });
const feedbackAudio = useStandardGameFeedback(soundEnabled);
const { setGameTimeout, clearGameTimers } = useGameTimers();
const running = computed(() => session.status === "running");

const art = (need: Need, kind: "wants" | "happy" | "item") =>
  resolvePublicAssetUrl(`images/pony-wants/${need}-${kind}.webp`);

let queue: Need[] = roundNeeds();
const need = ref<Need>(queue.shift()!);
/** look: only the pony, the cards rest; give: she tries the thing; no / happy: her answer. */
const phase = ref<"look" | "answer" | "give" | "no" | "happy">("look");
const given = ref<Need>();

/** First there is time to look at the pony, then the cards can be chosen. */
function look() {
  phase.value = "look";
  given.value = undefined;
  setGameTimeout(() => (phase.value = "answer"), 1500);
}

function choose(item: Need) {
  if (!running.value || phase.value !== "answer") return;
  prompt.cancelPending();
  voice.cancelPending();
  given.value = item;
  phase.value = "give";
  const details = { targetId: `${gameId}:${item}`, expected: need.value, actual: item };
  setGameTimeout(() => {
    if (item === need.value) enjoy(details);
    else refuse(details);
  }, 1000);
}

function refuse(details: Record<string, unknown>) {
  phase.value = "no";
  recordMistake({ ...details, isCorrect: false });
  void feedbackAudio.playMistake();
  voice.play(`${gameId}.mistake`, 300);
  setGameTimeout(look, 1900);
}

function enjoy(details: Record<string, unknown>) {
  phase.value = "happy";
  void feedbackAudio.playSuccess();
  voice.play(`${gameId}.${need.value}`, 500);
  // Counted after the pony has been happy: the last success closes the round.
  setGameTimeout(() => {
    recordSuccess({ ...details, isCorrect: true });
    const next = queue.shift();
    if (!running.value || !next) return;
    need.value = next;
    look();
    voice.play(`${gameId}.prompt`, 400);
  }, 3800);
}

watch(
  () => session.status,
  (status) => {
    if (status !== "paused") return;
    prompt.cancelPending();
    voice.cancelPending();
  },
);

function restart() {
  clearGameTimers();
  voice.cancelPending();
  queue = roundNeeds();
  need.value = queue.shift()!;
  startSession();
  prompt.playStartPrompt();
  look();
}

onMounted(() => {
  voice.warm();
  for (const { id } of needs)
    for (const kind of ["wants", "happy", "item"] as const) new Image().src = art(id, kind);
  look();
});
</script>

<template>
  <div class="pony-wants">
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

    <main class="field" :class="[`field--${need}`, { frozen: !running }]">
      <!-- The scene helps to guess: the hot sun, the moon and the stars. -->
      <div v-if="need === 'drink'" class="sun" aria-hidden="true" />
      <div v-if="need === 'sleep'" class="night" aria-hidden="true">
        <span class="moon" />
        <span v-for="n in 5" :key="n" class="star">★</span>
      </div>

      <!-- Pictures, not buttons: it is safe to look at the pony. -->
      <div class="pony" :class="`pony--${phase}`">
        <img
          class="pony-art"
          :src="art(need, phase === 'happy' ? 'happy' : 'wants')"
          :alt="title"
        />
        <img
          v-if="given && (phase === 'give' || phase === 'no')"
          class="given"
          :src="art(given, 'item')"
          alt=""
        />
      </div>

      <div class="cards">
        <GameDwellButton
          v-for="{ id, item } in needs"
          :key="id"
          class="card"
          :class="{ 'card--resting': phase !== 'answer', 'card--given': given === id }"
          :target-id="`${gameId}:${id}`"
          :disabled="!running || phase !== 'answer'"
          :dwell-ms="session.settings.dwellMs"
          :hit-padding="12"
          min-height="0"
          @select="choose(id)"
        >
          <template #default>
            <img class="card-art" :src="art(id, 'item')" :alt="item" />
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
.pony-wants {
  background: #fff8ec;
  block-size: 100dvh;
  overflow: hidden;
  position: relative;
}

.field {
  background: linear-gradient(#d9f0fb, #eef7d8 62%, #cfe8a9 62%);
  container-type: size;
  inset: var(--game-hud-clearance, 10.5rem) 0 0;
  overflow: hidden;
  position: absolute;
}

.field--drink {
  background: linear-gradient(#ffe08a, #fff1c4 62%, #ecd28a 62%);
}

.field--sleep {
  background: linear-gradient(#2d3a78, #6f78bd 62%, #56704f 62%);
}

.frozen * {
  animation-play-state: paused !important;
}

.sun,
.moon {
  aspect-ratio: 1;
  block-size: 24cqh;
  border-radius: 50%;
  inset: 3cqh auto auto 2cqw;
  position: absolute;
}

.sun {
  animation: heat 1200ms ease-in-out infinite alternate;
  background: #ffb300;
  box-shadow: 0 0 0 2cqh #ffcf4d99;
}

.moon {
  block-size: 18cqh;
  box-shadow: inset -4cqh -1cqh 0 0 #fff3b8;
}

.star {
  color: #fff3b8;
  font-size: 5cqh;
  inset: 5cqh auto auto 18cqw;
  position: absolute;
}

.star:nth-of-type(3) {
  inset: 14cqh auto auto 30cqw;
}

.star:nth-of-type(4) {
  inset: 4cqh auto auto 48cqw;
}

.star:nth-of-type(5) {
  inset: 9cqh auto auto 68cqw;
}

.star:nth-of-type(6) {
  inset: 3cqh auto auto 88cqw;
}

.pony,
.cards {
  /* 190 CSS pixels at least: in a narrow window the pony gets smaller, not the targets. */
  --card: max(18cqw, 11.875rem);
  --gap: clamp(1rem, 5cqw - 1.6rem, 3cqw);
}

.pony {
  inset: 14cqh auto 5cqh 1cqw;
  inline-size: min(34cqw, 97cqw - 3 * var(--card) - 2 * var(--gap));
  position: absolute;
}

.pony-art {
  block-size: 100%;
  inline-size: 100%;
  object-fit: contain;
  object-position: center bottom;
}

/* She shakes her head: no, this is not it. */
.pony--no .pony-art {
  animation: refuse 450ms ease-in-out 3;
  transform-origin: 50% 90%;
}

.pony--happy .pony-art {
  animation: cheer 900ms ease-in-out infinite alternate;
}

.given {
  animation: give 700ms ease-out both;
  block-size: 34%;
  inline-size: 45%;
  inset: auto 0 0 auto;
  object-fit: contain;
  position: absolute;
}

.pony--no .given {
  opacity: 0;
  transition: opacity 500ms ease 700ms;
}

.cards {
  block-size: 56cqh;
  display: flex;
  gap: var(--gap);
  inset: 24cqh 1cqw auto auto;
  position: absolute;
}

.card {
  inline-size: var(--card);
}

.card :deep(.dwell-button) {
  background: #fffdf6 !important;
  block-size: 100%;
  border: 0.25rem solid #e3c79a !important;
  border-radius: 4cqh !important;
  padding: 1cqh !important;
}

.card :deep(.v-card--disabled > *) {
  opacity: 1;
}

.card--resting {
  opacity: 0.6;
}

.card--given {
  opacity: 1;
}

.card-art {
  block-size: 100%;
  inline-size: 100%;
  object-fit: contain;
}

@keyframes heat {
  to {
    box-shadow: 0 0 0 4cqh #ffcf4d66;
  }
}

@keyframes refuse {
  25% {
    transform: translateX(-4%) rotate(-3deg);
  }
  75% {
    transform: translateX(4%) rotate(3deg);
  }
}

@keyframes cheer {
  to {
    transform: translateY(-2%);
  }
}

@keyframes give {
  from {
    opacity: 0;
    transform: translateX(20cqw);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sun,
  .pony-art,
  .given {
    animation: none !important;
  }
}
</style>
