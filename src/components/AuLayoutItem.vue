<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { useLayoutItem, type LayoutPosition } from './layout'
import { toUnit } from './util'

/**
 * Pieza propia del layout de la app: ocupa un borde (`position`) y `AuMain` le deja hueco.
 * Sirve para paneles o barras a medida que no son una barra de app, un menú lateral ni un pie.
 */
const props = withDefaults(
  defineProps<{
    /** Borde que ocupa. */
    position: LayoutPosition
    /** Grosor en px (alto si es `top`/`bottom`, ancho si es `left`/`right`). */
    size?: number | string
    /** Visible y reservando espacio. Con `v-model` se puede ocultar con animación. */
    modelValue?: boolean
    /** Orden dentro del layout (menor = más afuera). */
    order?: number | string
    /** Posición absoluta en vez de fija. */
    absolute?: boolean
  }>(),
  { size: 300, modelValue: true },
)

const size = computed(() => Number(props.size))
const item = useLayoutItem({
  position: () => props.position,
  size,
  active: () => props.modelValue,
  order: () => props.order,
  absolute: () => props.absolute,
})
const style = computed<CSSProperties>(() => {
  const vertical = props.position === 'left' || props.position === 'right'
  const s: CSSProperties = { ...(item?.styles.value ?? {}), [vertical ? 'width' : 'height']: toUnit(size.value) }
  if (!props.modelValue) {
    const sign = props.position === 'left' || props.position === 'top' ? '-' : ''
    s.transform = vertical ? `translateX(${sign}110%)` : `translateY(${sign}110%)`
  }
  return s
})
</script>

<template>
  <div class="au-layout-item" :class="`au-layout-item--${position}`" :style="style" :aria-hidden="!modelValue || undefined">
    <slot />
  </div>
</template>

<style>
.au-layout-item { overflow: hidden; transition: transform var(--au-duration-slower) var(--au-ease-in-out); }
.au-app[data-ready] .au-layout-item,
.au-layout[data-ready] .au-layout-item {
  transition:
    transform var(--au-duration-slower) var(--au-ease-in-out),
    top var(--au-duration-slow) var(--au-ease-in-out),
    bottom var(--au-duration-slow) var(--au-ease-in-out),
    left var(--au-duration-slow) var(--au-ease-in-out),
    right var(--au-duration-slow) var(--au-ease-in-out);
}
</style>
