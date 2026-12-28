<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, toRef, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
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
  type DanceMode,
  labels,
  canAddToCombo,
  canSelect,
  comboLength,
  danceRoundLength,
  moveMs,
  moves,
  parseDanceMode,
  poseTimeline,
  roundLength,
  visibleItems,
} from "./model";
import { createFoley } from "./foley";
import "./scene.css";

const { gameId } = defineProps<{ gameId: Activity }>();
const title = findGame(gameId)!.title;
const router = useRouter();
const route = useRoute();
const dance = gameId === "pony-dance";
const brush = gameId === "brush-teeth";
// Dance: the mode is kept in the address, so a new round of a longer session keeps it.
const mode = ref<DanceMode | undefined>(dance ? parseDanceMode(route.query.mode) : "single");
const combo = ref<string[]>([]);
/** Combo only: which of the three movements is on the stage. */
const dancing = ref(-1);
/** Restarts the CSS animation when the same movement is danced again. */
const beat = ref(0);
const {
  session,
  durationMs,
  metrics,
  recommendation,
  pauseSession,
  resumeSession,
  recordSuccess,
  startSession,
} = useGameSessionFor(gameId, {
  autoStart: !!mode.value,
  maxSteps: dance && mode.value ? danceRoundLength(mode.value) : roundLength(gameId),
  overrides: { sound: true },
});
const soundEnabled = toRef(session.settings, "sound");
const promptId = () =>
  !dance
    ? `${gameId}.prompt`
    : !mode.value
      ? "pony-dance.mode-choice"
      : mode.value === "combo"
        ? "pony-dance.combo-prompt"
        : "pony-dance.prompt";
const prompt = useStartPromptAudio({ gameId, soundEnabled, assetId: promptId() });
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

function chooseMode(next: DanceMode) {
  mode.value = next;
  void router.replace({ query: { ...route.query, mode: next } });
  session.maxSteps = session.settings.maxSteps = danceRoundLength(next);
  restart();
}

function startMusic() {
  if (!soundEnabled.value || !band) return;
  for (const role of ponyRoles) void band.setRole(role, true).catch(() => undefined);
}

/** Puts one movement on the stage for moveMs, starting `at` ms from now. */
function danceMove(id: string, at: number, index = -1) {
  setGameTimeout(() => {
    beat.value += 1;
    dancing.value = index;
    pose.value = id;
  }, at);
  for (const [t, value] of poseTimeline(id)) setGameTimeout(() => (second.value = value), at + t);
}

function disabled(id: string) {
  if (!running.value || !!active.value) return true;
  if (dance && mode.value === "combo") return !canAddToCombo(combo.value, id);
  return !canSelect(gameId, done.value, id);
}

function select(id: string) {
  if (disabled(id)) return;
  if (dance && mode.value === "combo") {
    combo.value.push(id);
    if (combo.value.length < comboLength) return;
    active.value = "combo";
    setGameTimeout(() => {
      startMusic();
      combo.value.forEach((move, i) => danceMove(move, i * moveMs, i));
      setGameTimeout(complete, comboLength * moveMs);
    }, 500);
    return;
  }
  active.value = id;
  if (dance) {
    danceMove(id, 0);
    setGameTimeout(complete, moveMs);
    startMusic();
    return;
  }
  if (!brush) {
    setGameTimeout(() => (pose.value = "eat"), 400);
    setGameTimeout(() => (pose.value = "happy"), 1110);
  }
  setGameTimeout(complete, 1800);
  if (soundEnabled.value) foley.play(brush);
}

function complete() {
  if (!active.value || !running.value) return;
  const id = active.value === "combo" ? "combo:" + combo.value.join("-") : active.value;
  band?.stopAll();
  done.value.push(id);
  active.value = "";
  pose.value = "";
  dancing.value = -1;
  combo.value = [];
  recordSuccess({ targetId: gameId + ":" + id });
  if (id.startsWith("combo:") && running.value) prompt.play("pony-dance.combo-next", 300);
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
      dancing.value = -1;
      combo.value = [];
    }
  },
);
watch(soundEnabled, (enabled) => {
  band?.setMuted(!enabled);
  if (!enabled) foley.pause();
});
function restart() {
  done.value = [];
  combo.value = [];
  dancing.value = -1;
  active.value = "";
  pose.value = "";
  startSession();
  prompt.play(promptId(), 450);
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
    <div class="playfield" :class="{ frozen: !running && !!mode }">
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
      <div v-if="!brush" :key="beat" class="actor" :class="pose" aria-hidden="true">
        <img :src="actor" alt="" />
      </div>
      <img v-if="!brush && !dance" class="trough" :src="art('trough')" alt="" />
      <div v-if="mode === 'combo'" class="combo-slots" aria-label="Танец из трёх движений">
        <div
          v-for="i in comboLength"
          :key="i"
          class="slot"
          :class="{ now: dancing === i - 1, next: !active && combo.length === i - 1 }"
        >
          <img v-if="combo[i - 1]" :src="art(combo[i - 1])" :alt="labels[combo[i - 1]]" />
          <span v-else>{{ i }}</span>
        </div>
      </div>
      <div v-if="mode" class="choices">
        <GameDwellButton
          v-for="(id, index) in items"
          :key="id"
          :class="['choice', id, { used: done.includes(id) && !dance, working: active === id }]"
          :target-id="gameId + ':' + id"
          :disabled="disabled(id)"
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
      <div v-if="!mode" class="dance-modes">
        <h1>Как будет танцевать пони?</h1>
        <div class="modes">
          <GameDwellButton
            target-id="pony-dance:mode:single"
            :dwell-ms="session.settings.dwellMs"
            min-height="0"
            color="transparent"
            @select="chooseMode('single')"
          >
            <template #default>
              <div class="mode-card">
                <div class="pics"><img :src="art('jump')" alt="" /></div>
                <strong>Одно движение</strong>
              </div>
            </template>
          </GameDwellButton>
          <GameDwellButton
            target-id="pony-dance:mode:combo"
            :dwell-ms="session.settings.dwellMs"
            min-height="0"
            color="transparent"
            @select="chooseMode('combo')"
          >
            <template #default>
              <div class="mode-card">
                <div class="pics">
                  <img v-for="move in moves" :key="move" :src="art(move)" alt="" />
                </div>
                <strong>Танец из трёх движений</strong>
              </div>
            </template>
          </GameDwellButton>
        </div>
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
