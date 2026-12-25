<script setup lang="ts">
defineProps<{ action?: string }>();
</script>
<template>
  <svg viewBox="0 0 400 400" :class="['pony', action]" aria-hidden="true">
    <g
      class="body"
      stroke="#632d20"
      stroke-linecap="round"
      stroke-linejoin="round"
      stroke-width="5"
      fill="#ffb041"
    >
      <path
        class="tail"
        fill="#9d4929"
        d="M142 217Q61 178 46 259Q37 314 12 283Q10 350 69 337Q50 353 35 348Q90 378 109 310Q114 246 154 244Z"
      />
      <path
        v-for="x in [165, 242]"
        :key="x"
        :transform="'translate(' + x + ' 0)'"
        fill="#df7525"
        d="M-23 258L-18 346Q5 353 28 345L17 251"
      />
      <path
        d="M140 230C102 254 123 310 188 303Q271 318 291 186L218 153Q225 221 183 219Q158 218 140 230Z"
      />
      <g v-for="x in [137, 218]" :key="x" :transform="'translate(' + x + ' 0)'">
        <g :class="x === 137 ? 'rear' : 'front'">
          <path d="M-13 258L-29 355Q0 365 23 355L22 278" />
          <path fill="#904324" d="M-26 335Q-3 342 22 335L25 359Q0 369 -30 360Z" />
        </g>
      </g>
      <g class="head">
        <path
          fill="#934324"
          d="M278 85Q189 55 178 154Q172 206 148 179Q157 221 190 217Q181 233 165 228Q205 262 228 219Z"
        />
        <path d="M262 94Q314 8 323 42Q333 92 299 117Z" />
        <path
          d="M220 118Q168 105 190 43Q195 24 231 63L245 83C314 45 365 94 352 156C409 224 293 249 237 206Q193 174 220 118Z"
        />
        <path fill="#ff8760" stroke="none" d="M224 103Q194 99 199 58Q222 74 224 103" />
        <path
          fill="#a7522a"
          d="M233 83Q232 28 304 42Q327 47 328 24Q350 41 338 57Q372 63 361 104Q351 74 310 86Q328 118 278 117Q296 100 276 89Q252 109 233 83Z"
        />
        <path d="M252 70Q265 54 298 59" stroke="#d57a42" stroke-width="9" />
        <g v-for="x in [270, 335]" :key="x" :transform="'translate(' + x + ' 148)'">
          <ellipse rx="20" ry="26" fill="white" stroke-width="3" />
          <ellipse cx="5" cy="3" rx="14" ry="21" fill="#381e21" stroke="none" />
          <circle cx="10" cy="-6" r="6" stroke="none" fill="white" />
          <circle cy="10" r="3" stroke="none" fill="white" />
        </g>
        <ellipse cx="322" cy="194" rx="47" ry="30" fill="#ffcf82" stroke="none" />
        <ellipse cx="253" cy="184" rx="16" ry="8" fill="#ff8750" stroke="none" />
        <path
          d="M317 180l3 2M353 178l-3 2M302 192Q319 205 341 191Q322 236 302 192"
          fill="#e65550"
          stroke-width="4"
        />
      </g>
    </g>
  </svg>
</template>
<style scoped>
.body {
  transform-origin: 50% 90%;
}
.head {
  transform-origin: 60% 48%;
}
.front,
.rear {
  transform-origin: 0 66%;
}
.tail {
  transform-origin: 35% 55%;
  animation: swish 2s ease-in-out infinite alternate;
}
.pony.jump .body {
  animation: jump 1.65s ease-in-out;
}
.pony.jump .front,
.pony.bow .front {
  animation: knee 1.65s ease-in-out;
}
.pony.jump .rear {
  animation: knee 1.65s ease-in-out reverse;
}
.pony.bow .head,
.pony.eat .head {
  animation: nod 1.65s ease-in-out;
}
.pony.bow .body {
  animation: bow 1.65s ease-in-out;
}
.pony.spin .body {
  animation: turn 1.65s linear;
}
.pony.spin .front,
.pony.spin .rear {
  animation: trot 0.41s ease-in-out 4 alternate;
}
.pony.spin .rear {
  animation-direction: alternate-reverse;
}
@keyframes swish {
  to {
    transform: rotate(12deg);
  }
}
@keyframes jump {
  18%,
  82% {
    transform: scale(1.03, 0.92);
  }
  50% {
    transform: translateY(-21%) rotate(-9deg);
  }
}
@keyframes knee {
  45%,
  60% {
    transform: rotate(42deg);
  }
}
@keyframes nod {
  35%,
  65% {
    transform: rotate(30deg);
  }
}
@keyframes bow {
  40%,
  60% {
    transform: rotate(10deg) translateY(3%);
  }
}
@keyframes turn {
  0%,
  100% {
    transform: translate(0, 0) scale(1);
  }
  24% {
    transform: translate(19%, -4%) scale(0.88);
    animation-timing-function: step-end;
  }
  25% {
    transform: translate(19%, -4%) scale(-0.88, 0.88);
    animation-timing-function: ease-in-out;
  }
  50% {
    transform: translate(0, -12%) scale(-0.75, 0.75);
  }
  74% {
    transform: translate(-19%, -4%) scale(-0.88, 0.88);
    animation-timing-function: step-end;
  }
  75% {
    transform: translate(-19%, -4%) scale(0.88);
  }
}
@keyframes trot {
  from {
    transform: rotate(-18deg);
  }
  to {
    transform: rotate(24deg);
  }
}
</style>
