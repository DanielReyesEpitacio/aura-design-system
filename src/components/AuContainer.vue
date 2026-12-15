<script setup lang="ts">
/**
 * Contenedor centrado con margen lateral, como `v-container`. Su ancho máximo crece con
 * cada punto de corte (900 / 1200 / 1800 / 2400px desde md); con `fluid` ocupa todo el ancho.
 */
withDefaults(
  defineProps<{
    /** Siempre al 100% del ancho, sin ancho máximo. */
    fluid?: boolean
    /** Ancho máximo propio (px o cualquier unidad CSS). Gana sobre los puntos de corte. */
    maxWidth?: number | string
    tag?: string
  }>(),
  { tag: 'div' },
)
</script>

<template>
  <component
    :is="tag"
    class="au-container"
    :class="{ 'au-container--fluid': fluid }"
    :style="maxWidth != null ? { maxWidth: typeof maxWidth === 'number' || /^\d+$/.test(maxWidth) ? `${maxWidth}px` : maxWidth } : undefined"
  >
    <slot />
  </component>
</template>

<style>
:root { --au-container-padding: var(--au-space-4); }
.au-container {
  width: 100%;
  margin-right: auto;
  margin-left: auto;
  padding: var(--au-container-padding);
}
@media (min-width: 960px) { .au-container { max-width: 900px; } }
@media (min-width: 1280px) { .au-container { max-width: 1200px; } }
@media (min-width: 1920px) { .au-container { max-width: 1800px; } }
@media (min-width: 2560px) { .au-container { max-width: 2400px; } }
.au-container.au-container--fluid { max-width: 100%; }
</style>
