<script setup lang="ts">
/** Fragmento de código en línea (`code`) o en bloque (`pre`). */
withDefaults(
  defineProps<{
    /** Etiqueta HTML. Usa `pre` para bloques. */
    tag?: string
  }>(),
  { tag: 'code' },
)
</script>

<template>
  <component :is="tag" class="au-code" :class="{ 'au-code--block': tag === 'pre' }"><slot /></component>
</template>

<style>
.au-code {
  padding: 1px 5px;
  border-radius: var(--au-radius-sm);
  background: var(--au-bg-sunken);
  color: var(--au-text);
  font-family: var(--au-font-mono);
  font-size: 0.92em;
}
.au-code--block { display: block; margin: 0; padding: 12px 14px; overflow: auto; border-radius: var(--au-radius-lg); line-height: 1.6; white-space: pre; }
</style>
