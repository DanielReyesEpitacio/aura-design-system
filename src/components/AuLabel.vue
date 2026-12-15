<script setup lang="ts">
/** Etiqueta de texto de un control. Con `clickable` muestra el cursor de mano. */
defineProps<{
  /** Texto (también slot `default`). */
  text?: string
  /** Cursor de mano: la etiqueta activa su control al pulsarla. */
  clickable?: boolean
  /** `for` del `<label>`. */
  for?: string
}>()
</script>

<template>
  <label class="au-label" :class="{ 'au-label--clickable': clickable }" :for="$props.for"><slot>{{ text }}</slot></label>
</template>

<style>
.au-label { display: inline-flex; align-items: center; gap: 4px; color: var(--au-text); font-size: var(--au-text-md); user-select: none; }
.au-label--clickable { cursor: pointer; }
</style>
