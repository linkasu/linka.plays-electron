<script setup lang="ts">
import { computed, onMounted, reactive, ref, toRef, watch } from "vue";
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
import AppleCrate from "./AppleCrate.vue";
import {
  borrows,
  carries,
  carryPhrase,
  levels,
  phrasesOf,
  problemsPerRound,
  questionFor,
  resultOf,
  resultPhrase,
  roundProblems,
  tensOf,
  unitsOf,
  type Column,
  type Level,
  type Problem,
  type Question,
} from "./model";

const gameId = "column-math";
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
  maxSteps: problemsPerRound,
  overrides: { sound: true },
  finishOnMistakes: false,
});
const soundEnabled = toRef(session.settings, "sound");
const prompt = useStartPromptAudio({ gameId, soundEnabled });
const voice = useGamePromptAudio({
  gameId,
  soundEnabled,
  warmAssetIds: ["tens", "borrow", "mistake"].map((name) => `${gameId}.${name}`),
});
const feedbackAudio = useStandardGameFeedback(soundEnabled);
const { setGameTimeout, clearGameTimers } = useGameTimers();
const running = computed(() => session.status === "running");

const apple = resolvePublicAssetUrl("images/pony-activities/apple.webp");
const crate = resolvePublicAssetUrl("images/column-math/crate.webp");
const ponyCart = resolvePublicAssetUrl("images/column-math/pony-cart.webp");
const pony = gameArtSrc("comb-pony/pony-3");

const level = ref<Level>();
let queue: Problem[] = [];
const problem = ref<Problem>();
const question = ref<Question>();
/** The question waits for an answer; otherwise something is moving on the screen. */
const asking = ref(false);
const wrong = ref<number>();

/** What is on the table and in the example: the pictures and the digits change together. */
const table = reactive({
  rows: [] as { crates: number; apples: number }[],
  /** Ten apples are being packed / a crate is on its way between the columns. */
  packing: false,
  carried: false,
  opened: false,
  units: undefined as number | undefined,
  tens: undefined as number | undefined,
  done: false,
});

/** Apples of the two rows that go into the crate: the first ten, counted from the top. */
function isPacked(row: number, index: number) {
  if (!table.packing) return false;
  return index + (row === 0 ? 0 : table.rows[0].apples) <= 10;
}

function ask(column: Column) {
  if (!problem.value) return;
  question.value = questionFor(problem.value, column);
  asking.value = true;
  voice.playSequence(question.value.phrases, 200);
}

function openProblem() {
  const next = queue.shift();
  if (!next) return;
  problem.value = next;
  question.value = undefined;
  asking.value = false;
  const rows = [{ crates: tensOf(next.a), apples: unitsOf(next.a) }];
  // Subtraction shows only what there is: the second number is taken away from it.
  if (next.operator === "+") rows.push({ crates: tensOf(next.b), apples: unitsOf(next.b) });
  Object.assign(table, {
    rows,
    packing: false,
    carried: false,
    opened: false,
    units: undefined,
    tens: undefined,
    done: false,
  });
  if (!borrows(next)) {
    setGameTimeout(() => ask("units"), 900);
    return;
  }
  setGameTimeout(() => voice.play(`${gameId}.borrow`), 900);
  setGameTimeout(() => {
    table.opened = true;
    table.rows[0].crates -= 1;
    table.rows[0].apples += 10;
  }, 2600);
  setGameTimeout(() => ask("units"), 4600);
}

function choose(value: number) {
  const current = question.value;
  const example = problem.value;
  if (!running.value || !asking.value || !current || !example) return;
  asking.value = false;
  // A quick answer must not leave the rest of the question to talk over what comes next.
  voice.cancelPending();
  const details = {
    targetId: `${gameId}:answer:${value}`,
    expression: `${example.a} ${example.operator} ${example.b}`,
    column: current.column,
    expected: current.answer,
    actual: value,
  };
  if (value !== current.answer) {
    recordMistake({ ...details, isCorrect: false });
    wrong.value = value;
    void feedbackAudio.playMistake();
    voice.playSequence([`${gameId}.mistake`, current.phrases.at(-1)!], 250, 300);
    setGameTimeout(() => {
      wrong.value = undefined;
      asking.value = true;
    }, 1500);
    return;
  }
  void feedbackAudio.playSuccess();
  if (current.column === "units") solveUnits(example);
  else solveTens(example, details);
}

function solveUnits(example: Problem) {
  table.units = unitsOf(resultOf(example));
  if (carries(example)) {
    table.packing = true;
    voice.play(carryPhrase(example), 500);
    setGameTimeout(() => {
      table.packing = false;
      table.carried = true;
      table.rows[0].apples = 0;
      table.rows[1].apples = table.units ?? 0;
    }, 1300);
    setGameTimeout(() => ask("tens"), 4600);
    return;
  }
  if (example.operator === "−") table.rows[0].apples = table.units;
  setGameTimeout(() => ask("tens"), 1700);
}

function solveTens(example: Problem, details: Record<string, unknown>) {
  table.tens = tensOf(resultOf(example));
  if (example.operator === "−") table.rows[0].crates = table.tens;
  table.done = true;
  voice.play(resultPhrase(example), 500);
  // Counted after the pony has taken the apples away: the last success closes the round.
  setGameTimeout(() => {
    recordSuccess({ ...details, isCorrect: true });
    if (running.value) openProblem();
  }, 4200);
}

function begin(next: Level) {
  if (!running.value) return;
  level.value = next;
  voice.cancelPending();
  queue = roundProblems(next);
  openProblem();
}

// The voice does not go on over the pause; the question is repeated after it.
watch(
  () => session.status,
  (status, previous) => {
    if (status === "paused") {
      prompt.cancelPending();
      voice.cancelPending();
    }
    if (status === "running" && previous === "paused" && asking.value && question.value)
      voice.playSequence(question.value.phrases, 200);
  },
);

function restart() {
  clearGameTimers();
  voice.cancelPending();
  wrong.value = undefined;
  startSession();
  if (level.value) begin(level.value);
}

onMounted(() => {
  voice.warm();
  for (const src of [apple, crate, ponyCart, pony]) new Image().src = src;
});

function example({ problems }: Level) {
  return problems[0];
}

/** The column being solved; both are bright while a crate moves between them. */
const focus = computed(() =>
  table.done || (table.units !== undefined && question.value?.column === "units")
    ? undefined
    : question.value?.column,
);

/** The top number while a ten is borrowed: 42 is worked out as 3 tens and 12 units. */
const borrowedTens = computed(() =>
  table.opened && problem.value ? tensOf(problem.value.a) - 1 : undefined,
);
const borrowedUnits = computed(() =>
  table.opened && problem.value ? unitsOf(problem.value.a) + 10 : undefined,
);
</script>

<template>
  <div class="column-math">
    <GameHud
      title="Примеры в столбик"
      :step="session.step"
      :max-steps="session.maxSteps"
      :duration-ms="durationMs"
      :session-seconds="session.settings.sessionSeconds"
      :paused="session.status === 'paused'"
      :show-timer="false"
      @pause="pauseSession"
      @resume="resumeSession"
    />

    <div v-if="!problem" class="field levels">
      <GameDwellButton
        v-for="item in levels"
        :key="item.id"
        class="level"
        :target-id="`${gameId}:level:${item.id}`"
        :disabled="!running"
        :dwell-ms="session.settings.dwellMs"
        :hit-padding="8"
        min-height="0"
        @select="begin(item)"
      >
        <template #default>
          <div class="level-example" aria-hidden="true">
            <span class="sign">{{ example(item).operator }}</span>
            <span>{{ example(item).a }}</span>
            <span>{{ example(item).b }}</span>
          </div>
          <div class="level-title">{{ item.title }}</div>
        </template>
      </GameDwellButton>
    </div>

    <div v-else class="field" :class="{ frozen: !running }">
      <div
        class="example"
        :class="focus && `example--${focus}`"
        role="img"
        :aria-label="`${problem.a} ${problem.operator} ${problem.b}`"
      >
        <span class="sign">{{ problem.operator }}</span>
        <span class="tens small">{{ table.carried ? 1 : (borrowedTens ?? "") }}</span>
        <span class="units small">{{ borrowedUnits ?? "" }}</span>
        <span class="tens" :class="{ crossed: table.opened }">{{ tensOf(problem.a) }}</span>
        <span class="units" :class="{ crossed: table.opened }">{{ unitsOf(problem.a) }}</span>
        <span class="tens">{{ tensOf(problem.b) }}</span>
        <span class="units">{{ unitsOf(problem.b) }}</span>
        <span class="line" />
        <span class="tens result">{{ table.tens ?? "" }}</span>
        <span class="units result">{{ table.units ?? "" }}</span>
      </div>

      <div class="table" :class="focus && `table--${focus}`" aria-hidden="true">
        <div class="heap heap--tens">
          <div v-for="(row, r) in table.rows" :key="r" class="crates">
            <AppleCrate v-if="r === 0 && table.carried" class="crate crate--carried" />
            <AppleCrate v-for="n in row.crates" :key="n" class="crate" />
          </div>
        </div>
        <div class="heap heap--units">
          <div v-for="(row, r) in table.rows" :key="r" class="apples">
            <img
              v-for="n in row.apples"
              :key="n"
              :class="['apple', { 'apple--packed': isPacked(r, n) }]"
              :src="apple"
              alt=""
            />
          </div>
        </div>
      </div>

      <!-- Solved: the pony takes the apples away in the place of the answers. -->
      <img
        v-if="table.done"
        class="cart"
        :class="{ 'cart--held': !running }"
        :src="ponyCart"
        alt=""
      />
      <img v-else class="pony" :src="pony" alt="" />

      <div v-if="!table.done" class="answers">
        <GameDwellButton
          v-for="value in question?.options ?? []"
          :key="`${question?.column}-${value}`"
          class="answer"
          :class="{ 'answer--wrong': wrong === value, 'answer--resting': !asking }"
          :target-id="`${gameId}:answer:${value}`"
          :disabled="!running || !asking"
          :dwell-ms="session.settings.dwellMs"
          :hit-padding="12"
          min-height="0"
          @select="choose(value)"
        >
          <template #default>
            <span class="answer-number">{{ value }}</span>
          </template>
        </GameDwellButton>
      </div>
    </div>

    <GameResultDialog
      :model-value="session.status === 'finished'"
      title="Примеры в столбик"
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
.column-math {
  /* Plain on purpose: the meadow has apples of its own, and here apples are counted. */
  background: linear-gradient(#e6f5fb, #f3f8e2 60%, #d9edbb);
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

.levels {
  display: grid;
  gap: 5cqh 5cqw;
  grid-template: 1fr 1fr / 1fr 1fr;
  padding: 3cqh 6cqw 5cqh;
}

.level-example,
.example {
  display: grid;
  font-variant-numeric: tabular-nums;
  font-weight: 800;
  line-height: 1.1;
}

.level-example {
  border-block-end: 0.6cqh solid #6b4a2f;
  column-gap: 1cqw;
  font-size: 12cqh;
  grid-template-columns: auto auto;
  margin-inline: auto;
}

.sign {
  align-self: center;
  grid-row: 1 / span 2;
}

.level-title {
  font-size: clamp(1rem, 4.4cqh, 2rem);
  font-weight: 700;
  margin-block-start: 1.5cqh;
}

.example {
  align-items: center;
  background: #fffdf6;
  border: 0.5cqh solid #e3c79a;
  border-radius: 3cqh;
  block-size: 58cqh;
  font-size: 13cqh;
  grid-template: 0.6fr 1fr 1fr 0.05fr 1fr / 0.7fr 1fr 1fr;
  inline-size: 24cqw;
  inset: 1cqh auto auto 2cqw;
  justify-items: center;
  padding: 1cqh 1cqw;
  position: absolute;
}

.example .sign {
  grid-area: 2 / 1 / span 2;
}

.example .tens {
  grid-column: 2;
}

.example .units {
  grid-column: 3;
}

.example .small {
  color: #c2410c;
  font-size: 7cqh;
}

.example .line {
  background: #6b4a2f;
  block-size: 0.7cqh;
  border-radius: 1cqh;
  grid-column: 1 / -1;
  inline-size: 100%;
}

.example .result {
  color: #1f7a4d;
}

.crossed {
  text-decoration: line-through;
  text-decoration-color: #c2410c;
  text-decoration-thickness: 0.6cqh;
}

.example--units .tens,
.example--tens .units,
.table--units .heap--tens,
.table--tens .heap--units {
  opacity: 0.3;
}

.table {
  block-size: 58cqh;
  display: grid;
  gap: 1cqw;
  grid-template-columns: 1.35fr 1fr;
  inline-size: 53cqw;
  inset: 1cqh auto auto 28cqw;
  position: absolute;
}

.heap {
  background: #ffffffc4;
  border-radius: 3cqh;
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  padding: 1cqh 0.8cqw;
  transition: opacity 400ms ease;
}

.crates,
.apples {
  align-content: center;
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 1cqh 0.6cqw;
}

/* Five in a row: ten is always two full rows. */
.apples {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  justify-items: center;
}

.crates {
  justify-content: flex-end;
}

.crate {
  inline-size: 9cqw;
}

.crate--carried {
  animation: carry 1600ms ease-in-out both;
}

.apple {
  block-size: min(4cqw, 9.5cqh);
  inline-size: min(4cqw, 9.5cqh);
  object-fit: contain;
  /* The picture has wide transparent margins. */
  transform: scale(1.15);
  transition:
    transform 900ms ease-in,
    opacity 900ms ease-in;
}

.apple--packed {
  opacity: 0.2;
  transform: translateX(-3cqw) scale(0.6);
}

.pony {
  block-size: 50cqh;
  inline-size: 17cqw;
  inset: 9cqh 1cqw auto auto;
  object-fit: contain;
  position: absolute;
}

.cart {
  animation: drive 2600ms ease-out both;
  block-size: 38cqh;
  inset: auto 0 2cqh;
  margin-inline: auto;
  max-inline-size: 90cqw;
  object-fit: contain;
  position: absolute;
}

.cart--held {
  animation-play-state: paused;
}

.answers {
  block-size: 33cqh;
  display: flex;
  gap: 6cqw;
  inset: auto 0 4cqh;
  justify-content: center;
  position: absolute;
}

.answer {
  inline-size: 20cqw;
}

.answer--resting {
  opacity: 0.55;
}

.answer--wrong {
  animation: shake 400ms ease-in-out;
}

.answer-number {
  font-size: 18cqh;
  font-variant-numeric: tabular-nums;
  font-weight: 800;
  line-height: 1;
}

@keyframes carry {
  from {
    transform: translateX(28cqw) scale(1.5);
  }
  30% {
    transform: translate(26cqw, -3cqh) scale(1.6);
  }
}

@keyframes drive {
  from {
    transform: translateX(-90cqw);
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
  .crate--carried,
  .cart,
  .answer--wrong {
    animation: none;
  }
}
</style>
