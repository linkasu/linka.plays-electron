<script setup lang="ts">
import { computed, onUnmounted, ref, toRef, watch } from "vue";
import { useRouter } from "vue-router";
import GameDwellButton from "../../components/game/GameDwellButton.vue";
import GameHud from "../../components/game/GameHud.vue";
import GameResultDialog from "../../components/game/GameResultDialog.vue";
import { useGameTimers } from "../../composables/useGameTimers";
import { useGameSessionFor } from "../../composables/useGameSessionFor";
import { useStartPromptAudio } from "../../composables/useStartPromptAudio";
import { resolveMenuRoute } from "../../core/menuMode";
import { gameArtSrc } from "../../core/gameArt";
import { findGame } from "../../data/games";
import { createPonyBand } from "../pony-band/band";
import { ponyStyles, ponyRoles } from "../pony-band/model";
import DancingPony from "./DancingPony.vue";
import { type Activity, labels, canSelect, roundLength, visibleItems } from "./model";
import { createFoley } from "./foley";
import "./scene.css";

const { gameId } = defineProps<{ gameId: Activity }>();
const title = findGame(gameId)!.title;
const router = useRouter();
const dance = gameId === "pony-dance";
const brush = gameId === "brush-teeth";
const {
  session,
  durationMs,
  metrics,
  recommendation,
  pauseSession,
  resumeSession,
  recordSuccess,
  startSession,
} = useGameSessionFor(gameId, { maxSteps: roundLength(gameId), overrides: { sound: true } });
const soundEnabled = toRef(session.settings, "sound");
const prompt = useStartPromptAudio({ gameId, soundEnabled });
const { setGameTimeout } = useGameTimers();
const done = ref<string[]>([]);
const active = ref("");
const items = computed(() => visibleItems(gameId, done.value));
const running = computed(() => session.status === "running");
const band = dance ? createPonyBand(ponyStyles[0]) : undefined;
const foley = createFoley();
const icons: Record<string, string> = {
  jump: "M30 52V8M10 28L30 8L50 28",
  bow: "M30 8V52M10 32L30 52L50 32",
  spin: "M51 25A22 22 0 1 0 50 40M52 7V26H33",
};
function select(id: string) {
  if (!running.value || active.value || !canSelect(gameId, done.value, id)) return;
  active.value = id;
  setGameTimeout(complete, 1800);
  if (!soundEnabled.value) return;
  if (band) {
    for (const role of ponyRoles) void band.setRole(role, true).catch(() => undefined);
  } else foley.play(brush);
}

function complete() {
  if (!active.value || !running.value) return;
  const id = active.value;
  done.value.push(id);
  active.value = "";
  recordSuccess({ targetId: gameId + ":" + id });
}
watch(
  () => session.status,
  (status) => {
    if (status === "paused") {
      band?.pause();
      foley.pause();
    }
    if (status === "running") {
      band?.resume();
      foley.resume();
    }
    if (status === "finished") {
      band?.stopAll();
      foley.pause();
      active.value = "";
    }
  },
);
watch(soundEnabled, (enabled) => {
  band?.setMuted(!enabled);
  if (!enabled) foley.pause();
});
function restart() {
  done.value = [];
  active.value = "";
  startSession();
  prompt.playStartPrompt();
}
onUnmounted(() => {
  band?.dispose();
  foley.dispose();
});
</script>

<template>
  <div class="pony-room" :class="gameId">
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
    <div class="playfield" :class="{ frozen: !running }">
      <div v-if="dance" class="theatre" aria-hidden="true">
        <i v-for="i in 9" :key="i" :style="{ left: i * 10 + '%', top: (i % 3) * 8 + 6 + '%' }">✦</i>
      </div>
      <div v-else-if="brush" class="face" aria-hidden="true">
        <div class="mane"></div>
        <div v-for="side in ['left', 'right']" :key="side" :class="['eye', side]"></div>
        <div class="nose"></div>
      </div>
      <div v-else class="meadow" aria-hidden="true"><div class="sun"></div></div>
      <div v-if="!brush" class="actor">
        <DancingPony :action="dance ? active : active ? 'eat' : ''" />
        <div v-if="!dance" class="trough"></div>
        <span v-if="active" class="reward" aria-hidden="true">{{ dance ? "♫" : "♥" }}</span>
      </div>
      <div class="choices">
        <GameDwellButton
          v-for="(id, index) in items"
          :key="id"
          :class="['choice', id, { used: done.includes(id) && !dance, working: active === id }]"
          :target-id="gameId + ':' + id"
          :disabled="!running || !!active || !canSelect(gameId, done, id)"
          :dwell-ms="session.settings.dwellMs"
          :hit-padding="brush ? 6 : 14"
          min-height="0"
          color="transparent"
          @select="select(id)"
        >
          <template #default>
            <div v-if="brush" class="enamel" role="img" :aria-label="'Зуб ' + (index + 1)">
              <span v-if="done.includes(id)" class="shine">✦</span>
              <svg v-else viewBox="0 0 160 140" aria-hidden="true">
                <path
                  fill="#ba8632"
                  d="M22 48Q24 14 65 34Q82 55 60 75Q19 81 22 48M73 105Q54 69 98 68Q134 70 124 101Q110 126 73 105"
                />
                <circle cx="116" cy="38" r="13" fill="#d5a440" />
              </svg>
              <div v-if="active === id" class="toothbrush"></div>
            </div>
            <div v-else-if="dance" class="movement" role="img" :aria-label="labels[id]">
              <DancingPony /><svg class="arrow" viewBox="0 0 60 60" aria-hidden="true">
                <path
                  :d="icons[id]"
                  fill="none"
                  stroke="#7435a2"
                  stroke-width="8"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
            <div v-else class="treat" role="img" :aria-label="labels[id]">
              <svg v-if="id === 'hay'" viewBox="0 0 180 170" aria-hidden="true">
                <g transform="rotate(25 90 85)" stroke-linecap="round">
                  <path
                    v-for="i in 17"
                    :key="i"
                    :d="
                      'M' +
                      (26 + i * 7) +
                      ' ' +
                      (21 + (i % 4) * 6) +
                      ' L' +
                      (55 + i * 4) +
                      ' 90 L' +
                      (32 + i * 6) +
                      ' ' +
                      (153 - (i % 3) * 5)
                    "
                    fill="none"
                    stroke-width="9"
                    :stroke="['#cd8524', '#f9d044', '#f2a329'][i % 3]"
                  />
                  <path d="M55 80H126M55 92H126" stroke="#a53e27" stroke-width="10" />
                </g>
              </svg>
              <svg v-else-if="id === 'sugar'" viewBox="0 0 180 170" aria-hidden="true">
                <g
                  v-for="xy in ['12 76', '87 76', '50 14']"
                  :key="xy"
                  :transform="'translate(' + xy + ')'"
                  stroke="#638da6"
                  stroke-width="3"
                  stroke-linejoin="round"
                >
                  <path fill="white" d="M0 20L34 0L70 20V60L34 80L0 60Z" />
                  <path fill="#dbf2ff" d="M0 20L34 40V80L0 60Z" />
                  <path fill="#abcee7" d="M34 40L70 20V60L34 80Z" />
                </g>
              </svg>
              <img v-else :src="gameArtSrc('words/' + id)" alt="" />
            </div>
          </template>
        </GameDwellButton>
      </div>
    </div>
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
