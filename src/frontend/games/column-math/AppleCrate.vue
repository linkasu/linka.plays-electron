<script setup lang="ts">
import { resolvePublicAssetUrl } from "../../core/publicAsset";

const apple = resolvePublicAssetUrl("images/pony-activities/apple.webp");
const crate = resolvePublicAssetUrl("images/column-math/crate.webp");
</script>

<template>
  <!-- Exactly ten apples, so that a crate can be counted. -->
  <div class="apple-crate">
    <img class="box" :src="crate" alt="" />
    <div class="ten">
      <img v-for="n in 10" :key="n" :src="apple" alt="" />
    </div>
  </div>
</template>

<style scoped>
.apple-crate {
  position: relative;
}

.box {
  display: block;
  inline-size: 100%;
}

/* The inside of the crate, above its front board. */
.ten {
  align-content: center;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  inset: 10% 9% 18%;
  position: absolute;
}

.ten img {
  block-size: 100%;
  display: block;
  inline-size: 100%;
  object-fit: contain;
  transform: scale(1.3);
}
</style>
