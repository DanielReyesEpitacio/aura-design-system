<script setup lang="ts">
withDefaults(defineProps<{ size?: number; label?: string }>(), { size: 16, label: 'Cargando' })
</script>

<template>
  <span v-if="$slots.default" class="au-spinner-wrap" :style="{ width: `${size}px`, height: `${size}px` }">
    <span class="au-spinner" role="status" :aria-label="label" :style="{ width: `${size}px`, height: `${size}px` }" />
    <span class="au-spinner-wrap__content"><slot /></span>
  </span>
  <span v-else class="au-spinner" role="status" :aria-label="label" :style="{ width: `${size}px`, height: `${size}px` }" />
</template>
