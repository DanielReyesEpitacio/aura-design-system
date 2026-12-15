<script setup lang="ts">
/** Cuerpo de una tarjeta, con el relleno de la tarjeta. */
withDefaults(defineProps<{ /** Etiqueta HTML. */ tag?: string }>(), { tag: 'div' })
</script>

<template>
  <component :is="tag" class="au-card-text"><slot /></component>
</template>

<style>
.au-card-text { flex: 1 1 auto; min-width: 0; padding: var(--_p, 16px); font-size: var(--au-text-base, 13px); }
.au-card-title + .au-card-text, .au-card-subtitle + .au-card-text { padding-top: 8px; }
</style>
