<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { useColor, type AuColor } from './color'
import { useLayoutItem } from './layout'
import { elevationShadow, toUnit } from './util'

/**
 * Franja fina en lo alto de la app (estado, hora, batería, avisos del sistema).
 * Dentro de `AuApp`/`AuLayout` ocupa el borde superior antes que la barra de la app.
 */
const props = withDefaults(
  defineProps<{
    color?: AuColor
    /** Alto en px. Por defecto 24 (32 con `window`). */
    height?: number | string
    /** Barra de ventana: un poco más alta, con aspecto de barra de título. */
    window?: boolean
    elevation?: number | string
    /** Orden dentro del layout (menor = más afuera). */
    order?: number | string
    /** Posición absoluta en vez de fija. */
    absolute?: boolean
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { tag: 'div' },
)

const size = computed(() => Number(props.height ?? (props.window ? 32 : 24)))
const item = useLayoutItem({ position: 'top', size, order: () => props.order ?? -1, absolute: () => props.absolute })
const colorAttrs = useColor(() => props.color)
const style = computed<CSSProperties>(() => ({
  ...(item?.styles.value ?? {}),
  ...(props.color ? colorAttrs.value.style : {}),
  height: toUnit(size.value),
  boxShadow: elevationShadow(props.elevation),
}))
</script>

<template>
  <component
    :is="tag"
    class="au-system-bar"
    :class="[color ? [...colorAttrs.class, 'au-system-bar--colored'] : null, { 'au-system-bar--window': window }]"
    :style="style"
  >
    <slot />
  </component>
</template>

<style>
.au-system-bar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: flex-end;
  gap: var(--au-space-2);
  width: 100%;
  padding: 0 var(--au-space-2);
  background: var(--au-bg-sunken);
  color: var(--au-text-secondary);
  font-size: var(--au-text-xs);
}
.au-system-bar--window { justify-content: flex-start; font-size: var(--au-text-sm); }
.au-system-bar--colored { background: var(--au-c); color: var(--au-c-on); }
.au-system-bar .au-icon { width: 14px; height: 14px; }
</style>
