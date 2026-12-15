<script setup lang="ts">
/** Subtítulo de una tarjeta, en texto secundario. */
withDefaults(defineProps<{ /** Etiqueta HTML. */ tag?: string }>(), { tag: 'div' })
</script>

<template>
  <component :is="tag" class="au-card-subtitle"><slot /></component>
</template>

<style>
.au-card-subtitle { margin: 0; padding: 0 var(--_p, 16px); font-size: var(--au-text-sm); line-height: 18px; color: var(--au-card-subtle, var(--au-text-secondary)); }
.au-card-item .au-card-subtitle { padding: 0; }
</style>
