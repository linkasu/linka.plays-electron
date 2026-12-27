<script setup lang="ts">
import { resolvePublicAssetUrl } from "../../core/publicAsset";

const apple = resolvePublicAssetUrl("images/pony-activities/apple.webp");
</script>

<template>
  <!-- Exactly ten apples, so that a crate can be counted. -->
  <div class="apple-crate">
    <img v-for="n in 10" :key="n" :src="apple" alt="" />
  </div>
</template>

<style scoped>
.apple-crate {
  align-content: center;
  aspect-ratio: 5 / 3;
  background: #b9783f;
  border: 0.18rem solid #6b3f1d;
  border-radius: 0.4rem;
  box-shadow: inset 0 -0.35rem #e2a05c;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  padding: 0.25rem;
}

.apple-crate img {
  display: block;
  inline-size: 100%;
  transform: scale(1.25);
}
</style>
