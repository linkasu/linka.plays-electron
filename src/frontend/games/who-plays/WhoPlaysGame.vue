<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, toRef, watch } from "vue";
import { useRouter } from "vue-router";
import GameDwellButton from "../../components/game/GameDwellButton.vue";
import GameHud from "../../components/game/GameHud.vue";
import GameResultDialog from "../../components/game/GameResultDialog.vue";
import { useGamePromptAudio } from "../../composables/useGamePromptAudio";
import { useGameSessionFor } from "../../composables/useGameSessionFor";
import { useGameTimers } from "../../composables/useGameTimers";
import { gameArtSrc } from "../../core/gameArt";
import { resolveMenuRoute } from "../../core/menuMode";
import { createPonyBand } from "../pony-band/band";
import { ponyArtId, ponyStyles, type PonyRole } from "../pony-band/model";
import {
  allInstrumentNames,
  createWhoPlaysRound,
  instrumentAssetId,
  whoPlaysRounds,
  type WhoPlaysRound,
} from "./model";

/** How long the part plays on its own: about two bars. */
const listenMs = 6500;
const rewardMs = 3800;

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
} = useGameSessionFor("who-plays", {
  maxSteps: whoPlaysRounds,
  overrides: { preset: "gentle", targetScale: 1.5, distractors: "none", sound: true },
  finishOnMistakes: false,
});
const soundEnabled = toRef(session.settings, "sound");
const voice = useGamePromptAudio({
  gameId: "who-plays",
  soundEnabled,
  warmAssetIds: [
    "who-plays.prompt",
    "who-plays.mistake",
    ...allInstrumentNames().map(instrumentAssetId),
  ],
});
const { setGameTimeout, clearGameTimers } = useGameTimers();

const round = ref<WhoPlaysRound>(createWhoPlaysRound(0));
const band = createPonyBand(round.value.style);
/** «listening»: the part plays; «answered»: the right pony plays with it, choices rest. */
const phase = ref<"listening" | "waiting" | "answered">("waiting");
const running = computed(() => session.status === "running");
let listenGeneration = 0;

async function listen(delayMs = 0) {
  const ticket = ++listenGeneration;
  band.stopAll();
  await band.setStyle(round.value.style);
  setGameTimeout(() => {
    if (ticket !== listenGeneration) return;
    phase.value = phase.value === "answered" ? "answered" : "listening";
    void band.setRole(round.value.target, true);
    setGameTimeout(() => {
      if (ticket !== listenGeneration) return;
      void band.setRole(round.value.target, false);
      if (phase.value === "listening") phase.value = "waiting";
    }, listenMs);
  }, delayMs);
}

function choose(role: PonyRole) {
  if (!running.value || phase.value === "answered") return;
  if (role !== round.value.target) {
    recordMistake({ targetId: `who-plays:${role}`, expected: round.value.target });
    voice.play("who-plays.mistake", 0);
    return;
  }
  phase.value = "answered";
  recordSuccess({ targetId: `who-plays:${role}`, style: round.value.style.id });
  voice.play(instrumentAssetId(round.value.style.instruments[role]), 0);
  // The right pony plays with the music.
  listenGeneration++;
  void band.setRole(role, true);
  setGameTimeout(() => {
    band.stopAll();
    if (session.status !== "running") return;
    nextRound();
  }, rewardMs);
}

function nextRound() {
  round.value = createWhoPlaysRound(session.step, round.value);
  phase.value = "waiting";
  void band.preload(round.value.style);
  void listen(700);
}

function repeat() {
  if (!running.value || phase.value === "answered") return;
  void listen(0);
}

function restart() {
  clearGameTimers();
  band.stopAll();
  startSession();
  round.value = createWhoPlaysRound(0);
  phase.value = "waiting";
  void listen(2400);
}

watch(
  () => session.status,
  (status) => {
    if (status === "paused") band.pause();
    else if (status === "running") band.resume();
    else if (status === "finished") band.stopAll();
  },
);
watch(soundEnabled, (value) => band.setMuted(!value), { immediate: true });

onMounted(() => {
  voice.warm();
  for (const style of ponyStyles) void band.preload(style);
  voice.play("who-plays.prompt", 400);
  // The part starts after the spoken task, so they do not talk over each other.
  void listen(2400);
});

onUnmounted(() => {
  clearGameTimers();
  voice.cancelPending();
  band.dispose();
});
</script>

<template>
  <div class="who-plays-shell">
    <GameHud
      title="Кто играет?"
      :step="session.step"
      :max-steps="session.maxSteps"
      :score="session.score"
      :mistakes="session.mistakes"
      :duration-ms="durationMs"
      :session-seconds="session.settings.sessionSeconds"
      :paused="session.status === 'paused'"
      @pause="pauseSession"
      @resume="resumeSession"
    />

    <main class="who-plays-stage">
      <div :class="['ponies', `ponies--${round.choices.length}`]">
        <GameDwellButton
          v-for="role in round.choices"
          :key="`${round.id}:${role}`"
          :class="['pony', { 'pony--playing': phase === 'answered' && role === round.target }]"
          :target-id="`who-plays:${role}`"
          :disabled="!running || phase === 'answered'"
          :dwell-ms="session.settings.dwellMs"
          min-height="0"
          color="#fffaf0"
          @select="choose(role)"
        >
          <template #default>
            <div class="pony-content" :aria-label="`Пони: ${round.style.instruments[role]}`">
              <img class="pony-art" :src="gameArtSrc(ponyArtId(round.style.id, role))" alt="" />
              <span
                v-if="phase === 'answered' && role === round.target"
                class="pony-notes"
                aria-hidden="true"
                >♪ ♫</span
              >
            </div>
          </template>
        </GameDwellButton>
      </div>

      <GameDwellButton
        class="listen"
        target-id="who-plays:listen"
        :disabled="!running || phase === 'answered'"
        :dwell-ms="session.settings.dwellMs"
        min-height="0"
        color="#eef5ff"
        @select="repeat"
      >
        <template #default>
          <div class="listen-content">
            <v-icon
              :icon="phase === 'listening' ? 'mdi-volume-high' : 'mdi-ear-hearing'"
              class="listen-icon"
            />
            <span class="text-h5 font-weight-bold">Послушать ещё раз</span>
          </div>
        </template>
      </GameDwellButton>
    </main>

    <GameResultDialog
      :model-value="session.status === 'finished'"
      title="Кто играет?"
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
.who-plays-shell {
  background: linear-gradient(180deg, #fff8ec 0%, #f3ecff 100%);
  block-size: 100vh;
  inline-size: 100vw;
  overflow: hidden;
  position: relative;
}

.who-plays-stage {
  box-sizing: border-box;
  display: grid;
  gap: clamp(1rem, 3vmin, 2.5rem);
  grid-template-rows: minmax(0, 1fr) auto;
  block-size: calc(100dvh - var(--game-hud-clearance, 10.5rem));
  inset-block-start: var(--game-hud-clearance, 10.5rem);
  inset-inline: 0;
  padding: clamp(0.75rem, 2vmin, 1.5rem) clamp(1rem, 4vw, 3rem) clamp(1rem, 3vmin, 2rem);
  position: absolute;
}

.ponies {
  display: grid;
  gap: clamp(2rem, 6vw, 5rem);
  justify-content: center;
  min-block-size: 0;
}

.ponies--2 {
  grid-template-columns: repeat(2, minmax(0, min(36vw, 60dvh)));
}

.ponies--3 {
  grid-template-columns: repeat(3, minmax(0, min(28vw, 55dvh)));
}

.pony {
  min-block-size: 0;
}

.pony :deep(.dwell-button) {
  block-size: 100%;
  border-radius: clamp(1rem, 3vmin, 2rem) !important;
  padding: clamp(0.25rem, 1vmin, 0.75rem) !important;
}

.pony :deep(.v-card--disabled > *),
.listen :deep(.v-card--disabled > *) {
  opacity: 1;
}

.pony--playing :deep(.dwell-button) {
  box-shadow: 0 0 1.75rem rgb(167 123 243 / 70%) !important;
}

.pony-content {
  align-items: center;
  block-size: 100%;
  display: flex;
  justify-content: center;
  min-block-size: 0;
  position: relative;
}

.pony-art {
  block-size: 100%;
  inline-size: 100%;
  min-block-size: 0;
  object-fit: contain;
}

.pony--playing .pony-art {
  animation: pony-bob 0.5s ease-in-out infinite alternate;
  transform-origin: 50% 100%;
}

@keyframes pony-bob {
  from {
    transform: translateY(0) rotate(-2deg);
  }
  to {
    transform: translateY(-4%) rotate(2deg);
  }
}

.pony-notes {
  color: #a77bf3;
  font-size: clamp(1.5rem, 5vmin, 3rem);
  font-weight: 700;
  inset-block-start: 4%;
  inset-inline-end: 8%;
  position: absolute;
}

.listen {
  justify-self: center;
  min-inline-size: min(26rem, 60vw);
}

.listen :deep(.dwell-button) {
  border-radius: clamp(1rem, 3vmin, 2rem) !important;
  min-block-size: clamp(5.5rem, 14dvh, 8rem);
}

.listen-content {
  align-items: center;
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.listen-icon {
  font-size: clamp(2rem, 6vmin, 3.5rem);
}

@media (prefers-reduced-motion: reduce) {
  .pony--playing .pony-art {
    animation: none;
  }
}
</style>
