<script setup lang="ts">
/** Marcador de carga. `lines` genera un párrafo; `circle` un avatar. */
withDefaults(defineProps<{ width?: string; height?: string; lines?: number; circle?: boolean; /** Con `false` muestra el contenido del slot (como v-skeleton-loader). */ loading?: boolean }>(), {
  loading: true,
  width: '100%',
  height: '10px',
})
</script>

<template>
  <slot v-if="!loading" />
  <span v-else-if="lines" class="au-skeleton-lines">
    <span v-for="i in lines" :key="i" class="au-skeleton" :style="{ width: i === lines && lines > 1 ? '60%' : width, height }" />
  </span>
  <span v-else class="au-skeleton" :style="{ width, height, borderRadius: circle ? '50%' : undefined }" />
</template>

<style>
.au-skeleton-lines { display: flex; flex-direction: column; gap: 8px; width: 100%; }
</style>
