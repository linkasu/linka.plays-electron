<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, toRef, watch } from "vue";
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
import { resolvePublicAssetUrl } from "../../core/publicAsset";
import {
  type Activity,
  labels,
  canSelect,
  moves,
  poseSwaps,
  roundLength,
  visibleItems,
} from "./model";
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
const art = (name: string) => resolvePublicAssetUrl("images/pony-activities/" + name + ".webp");
// Tooth boundaries on the 1774 × 887 illustration, from left to right.
const edges = [780, 866, 954, 1058, 1154, 1237, 1320];
const backdrop = art(dance ? "stage" : brush ? "smile" : "meadow");
const idle = gameArtSrc(dance ? "comb-pony/pony-6" : "comb-pony/pony-3");
const pose = ref("");
/** Dance only: the second drawing of the movement is on the stage. */
const second = ref(false);
const actor = computed(() => {
  if (!pose.value) return idle;
  return art(dance && second.value ? `${pose.value}-2` : pose.value);
});

onMounted(() => {
  const preload = brush
    ? ["brush", "sparkle"]
    : dance
      ? moves.map((move) => `${move}-2`)
      : ["eat", "happy", "hay", "bread", "sugar", "cookie"];
  for (const name of preload) new Image().src = art(name);
});

function select(id: string) {
  if (!running.value || active.value || !canSelect(gameId, done.value, id)) return;
  active.value = id;
  if (dance) {
    pose.value = id;
    second.value = true;
    for (const at of poseSwaps[id]) setGameTimeout(() => (second.value = !second.value), at);
  } else if (!brush) {
    setGameTimeout(() => (pose.value = "eat"), 400);
    setGameTimeout(() => (pose.value = "happy"), 1110);
  }
  setGameTimeout(complete, 1800);
  if (!soundEnabled.value) return;
  if (band) {
    for (const role of ponyRoles) void band.setRole(role, true).catch(() => undefined);
  } else foley.play(brush);
}

function complete() {
  if (!active.value || !running.value) return;
  const id = active.value;
  band?.stopAll();
  done.value.push(id);
  active.value = "";
  pose.value = "";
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
      pose.value = "";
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
  pose.value = "";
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
      <img class="backdrop" :src="backdrop" alt="" />
      <svg
        v-if="brush"
        class="plaque"
        viewBox="0 0 1774 887"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <svg
          v-for="(id, i) in items"
          :key="id"
          v-show="!done.includes(id)"
          :x="edges[i]"
          :width="edges[i + 1] - edges[i]"
          height="887"
          overflow="hidden"
        >
          <image :href="art('plaque')" :x="780 - edges[i]" y="544" width="540" height="210" />
        </svg>
      </svg>
      <div v-if="!brush" class="actor" :class="pose" aria-hidden="true">
        <img :src="actor" alt="" />
      </div>
      <img v-if="!brush && !dance" class="trough" :src="art('trough')" alt="" />
      <div class="choices">
        <GameDwellButton
          v-for="(id, index) in items"
          :key="id"
          :class="['choice', id, { used: done.includes(id) && !dance, working: active === id }]"
          :target-id="gameId + ':' + id"
          :disabled="!running || !!active || !canSelect(gameId, done, id)"
          :dwell-ms="session.settings.dwellMs"
          :hit-padding="brush ? 0 : 14"
          min-height="0"
          color="transparent"
          @select="select(id)"
        >
          <template #default>
            <template v-if="brush">
              <span :aria-label="'Зуб ' + (index + 1)" role="img" />
              <img v-if="active === id" class="brush" :src="art('brush')" alt="" />
              <img v-if="done.includes(id)" class="shine" :src="art('sparkle')" alt="" />
            </template>
            <img v-else-if="dance" class="movement" :src="art(id)" :alt="labels[id]" />
            <div v-else class="treat"><img :src="art(id)" :alt="labels[id]" /></div>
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
