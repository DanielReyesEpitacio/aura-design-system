<script setup lang="ts">
/** Atajo de teclado. `keys="Ctrl+Shift+P"` se dibuja tecla por tecla. */
const props = defineProps<{ keys: string }>()
const parts = () => props.keys.split('+')
</script>

<template>
  <span class="au-kbd-group">
    <template v-for="(k, i) in parts()" :key="i">
      <kbd class="au-kbd"><slot name="key" :key-name="k" :index="i">{{ k }}</slot></kbd>
    </template>
  </span>
</template>

<style>
.au-kbd-group { display: inline-flex; gap: 3px; vertical-align: middle; }
</style>
