<script setup lang="ts">
/** Ocupa el espacio libre de un contenedor flex, como `v-spacer` (empuja lo que va detrás al final). */
withDefaults(defineProps<{ tag?: string }>(), { tag: 'div' })
</script>

<template>
  <component :is="tag" class="au-spacer" />
</template>

<style>
.au-spacer { flex-grow: 1 !important; }
</style>
