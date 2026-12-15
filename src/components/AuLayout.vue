<script setup lang="ts">
import { createLayout } from './layout'

/**
 * Layout anidado, como `v-layout`: igual que `AuApp` pero dentro de un contenedor.
 * Sus barras, cajones y pies se colocan con `position: absolute` respecto a él
 * (útil para paneles, vistas previas o una app dentro de otra).
 */
withDefaults(
  defineProps<{
    /** Ocupa todo el alto de su contenedor. */
    fullHeight?: boolean
    tag?: string
  }>(),
  { tag: 'div' },
)
const layout = createLayout({ root: false })
</script>

<template>
  <component
    :is="tag"
    class="au-layout"
    :class="{ 'au-layout--full-height': fullHeight }"
    :data-ready="layout.ready.value || undefined"
  >
    <slot />
  </component>
</template>

<style>
.au-layout {
  position: relative;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}
.au-layout--full-height { height: 100%; min-height: 0; }
</style>
