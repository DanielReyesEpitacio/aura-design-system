<script setup lang="ts">
import { useColorValue } from './color'
/** Encabezado de sección dentro de una lista. */
withDefaults(
  defineProps<{
    /** Texto (también slot `default`). */
    title?: string
    /** Sangría para alinearlo con el texto de los elementos que llevan icono. */
    inset?: boolean
    /** Se queda pegado arriba al hacer scroll. */
    sticky?: boolean
    color?: string
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { tag: 'div' },
)

/** Colores del tema (`secondary`, `brand`…) o CSS. */
const toCss = useColorValue()
</script>

<template>
  <component :is="tag" class="au-list-subheader" :class="{ 'au-list-subheader--inset': inset, 'au-list-subheader--sticky': sticky }" :style="color ? { color: toCss(color) } : undefined">
    <slot>{{ title }}</slot>
  </component>
</template>

<style>
.au-list-subheader {
  display: flex;
  align-items: center;
  min-height: 28px;
  padding: 8px 12px 2px;
  color: var(--au-text-secondary);
  font-size: var(--au-text-xs);
  font-weight: var(--au-weight-semibold);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.au-list-subheader--inset { padding-left: 38px; }
.au-list-subheader--sticky { position: sticky; top: 0; z-index: 1; background: inherit; background-color: var(--au-bg-canvas); }
</style>
