<script setup lang="ts">
/** Título de una tarjeta. Úsalo suelto o dentro de `AuCardItem`. */
withDefaults(defineProps<{ /** Etiqueta HTML. */ tag?: string }>(), { tag: 'div' })
</script>

<template>
  <component :is="tag" class="au-card-title"><slot /></component>
</template>

<style>
.au-card-title { margin: 0; padding: 12px var(--_p, 16px) 0; font-size: var(--au-text-md); font-weight: var(--au-weight-semibold); line-height: 20px; overflow-wrap: anywhere; }
.au-card-item .au-card-title { padding: 0; }
</style>
