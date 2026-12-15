<script setup lang="ts">
/** Título de `AuToolbar`: ocupa el espacio libre y recorta con puntos suspensivos. */
withDefaults(
  defineProps<{
    /** Texto del título (también slot `default` o `text`). */
    text?: string
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { tag: 'div' },
)
</script>

<template>
  <component :is="tag" class="au-toolbar-title">
    <span class="au-toolbar-title__text"><slot name="text"><slot>{{ text }}</slot></slot></span>
  </component>
</template>

<style>
.au-toolbar-title { flex: 1 1 auto; min-width: 0; padding: 0 var(--au-space-2); font-size: var(--au-text-lg); font-weight: var(--au-weight-semibold); }
.au-toolbar-title__text { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
