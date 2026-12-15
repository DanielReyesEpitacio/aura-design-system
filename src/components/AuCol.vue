<script setup lang="ts">
import { computed } from 'vue'
import { gridBreakpoints, responsive, type GridAlignSelf, type GridCols, type GridOffset, type GridOrder } from './grid'

/**
 * Columna de la rejilla, como `v-col`. Sin `cols` reparte el espacio a partes iguales con sus
 * hermanas; con un número (1–12) ocupa esa fracción de las 12 columnas. Cada punto de corte
 * (`sm`, `md`, `lg`, `xl`, `xxl`) se aplica desde ese ancho en adelante:
 *
 * ```vue
 * <AuCol cols="12" md="6" lg="4">…</AuCol>   <!-- 1 por fila en móvil, 2 en md, 3 en lg -->
 * <AuCol cols="auto">…</AuCol>               <!-- tan ancha como su contenido -->
 * <AuCol md="4" offset-md="4">…</AuCol>      <!-- centrada desde md -->
 * ```
 */
const props = withDefaults(
  defineProps<{
    /** Columnas en todos los anchos (1–12), `'auto'` o `true` (reparte el espacio libre). */
    cols?: GridCols
    sm?: GridCols
    md?: GridCols
    lg?: GridCols
    xl?: GridCols
    xxl?: GridCols
    /** Columnas que deja libres delante. */
    offset?: GridOffset
    offsetSm?: GridOffset
    offsetMd?: GridOffset
    offsetLg?: GridOffset
    offsetXl?: GridOffset
    offsetXxl?: GridOffset
    /** Orden visual: número, `'first'` o `'last'`. */
    order?: GridOrder
    orderSm?: GridOrder
    orderMd?: GridOrder
    orderLg?: GridOrder
    orderXl?: GridOrder
    orderXxl?: GridOrder
    /** Alineación vertical propia (align-self). */
    alignSelf?: GridAlignSelf
    tag?: string
  }>(),
  { tag: 'div' },
)

const orderValue = (v: unknown) => (v === 'first' ? -1 : v === 'last' ? 13 : Number(v))

const layout = computed(() => {
  const p = props as unknown as Record<string, unknown>
  const classes: string[] = []
  const style: Record<string, string | number> = {}
  const cols = (value: unknown, sfx: string) => {
    if (value == null || value === false || value === '') return
    if (value === true) classes.push(`au-col--grow${sfx}`)
    else if (value === 'auto') classes.push(`au-col--auto${sfx}`)
    else {
      classes.push(`au-col--n${sfx}`)
      style[`--au-col${sfx}`] = Number(value)
    }
  }
  cols(p.cols, '')
  for (const bp of gridBreakpoints) cols(p[bp], `-${bp}`)

  for (const part of [
    responsive(p, 'offset', 'offset', 'au-col', Number),
    responsive(p, 'order', 'order', 'au-col', orderValue),
  ]) {
    classes.push(...part.classes)
    Object.assign(style, part.style)
  }
  if (props.alignSelf) style.alignSelf = props.alignSelf
  return { classes, style }
})
</script>

<template>
  <component :is="tag" class="au-col" :class="layout.classes" :style="layout.style">
    <slot />
  </component>
</template>

<style>
/* Sin tamaño: reparte el espacio con sus hermanas. */
.au-col {
  flex: 1 0 0;
  width: 100%;
  max-width: 100%;
  min-width: 0;
}
.au-col--n { flex: 0 0 calc(100% * var(--au-col) / 12); max-width: calc(100% * var(--au-col) / 12); }
.au-col--auto { flex: 0 0 auto; width: auto; max-width: 100%; }
.au-col--grow { flex: 1 0 0; width: 100%; max-width: 100%; }
.au-col--offset { margin-inline-start: calc(100% * var(--au-offset) / 12); }
.au-col--order { order: var(--au-order); }
@media (min-width: 600px) {
  .au-col--n-sm { flex: 0 0 calc(100% * var(--au-col-sm) / 12); max-width: calc(100% * var(--au-col-sm) / 12); }
  .au-col--auto-sm { flex: 0 0 auto; width: auto; max-width: 100%; }
  .au-col--grow-sm { flex: 1 0 0; width: 100%; max-width: 100%; }
  .au-col--offset-sm { margin-inline-start: calc(100% * var(--au-offset-sm) / 12); }
  .au-col--order-sm { order: var(--au-order-sm); }
}
@media (min-width: 960px) {
  .au-col--n-md { flex: 0 0 calc(100% * var(--au-col-md) / 12); max-width: calc(100% * var(--au-col-md) / 12); }
  .au-col--auto-md { flex: 0 0 auto; width: auto; max-width: 100%; }
  .au-col--grow-md { flex: 1 0 0; width: 100%; max-width: 100%; }
  .au-col--offset-md { margin-inline-start: calc(100% * var(--au-offset-md) / 12); }
  .au-col--order-md { order: var(--au-order-md); }
}
@media (min-width: 1280px) {
  .au-col--n-lg { flex: 0 0 calc(100% * var(--au-col-lg) / 12); max-width: calc(100% * var(--au-col-lg) / 12); }
  .au-col--auto-lg { flex: 0 0 auto; width: auto; max-width: 100%; }
  .au-col--grow-lg { flex: 1 0 0; width: 100%; max-width: 100%; }
  .au-col--offset-lg { margin-inline-start: calc(100% * var(--au-offset-lg) / 12); }
  .au-col--order-lg { order: var(--au-order-lg); }
}
@media (min-width: 1920px) {
  .au-col--n-xl { flex: 0 0 calc(100% * var(--au-col-xl) / 12); max-width: calc(100% * var(--au-col-xl) / 12); }
  .au-col--auto-xl { flex: 0 0 auto; width: auto; max-width: 100%; }
  .au-col--grow-xl { flex: 1 0 0; width: 100%; max-width: 100%; }
  .au-col--offset-xl { margin-inline-start: calc(100% * var(--au-offset-xl) / 12); }
  .au-col--order-xl { order: var(--au-order-xl); }
}
@media (min-width: 2560px) {
  .au-col--n-xxl { flex: 0 0 calc(100% * var(--au-col-xxl) / 12); max-width: calc(100% * var(--au-col-xxl) / 12); }
  .au-col--auto-xxl { flex: 0 0 auto; width: auto; max-width: 100%; }
  .au-col--grow-xxl { flex: 1 0 0; width: 100%; max-width: 100%; }
  .au-col--offset-xxl { margin-inline-start: calc(100% * var(--au-offset-xxl) / 12); }
  .au-col--order-xxl { order: var(--au-order-xxl); }
}
</style>
