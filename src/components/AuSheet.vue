<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import { useColor, type AuColor } from './color'
import { elevationShadow, roundedValue, useDimensions, type AuRounded, type DimensionProps } from './util'

/**
 * Superficie base: un bloque con fondo, borde, radio y sombra opcionales.
 * Es la pieza con la que se construyen tarjetas, barras y paneles a medida.
 */
export interface SheetProps extends DimensionProps {
  /** Color de fondo: un color del tema (`primary`, `success`…) o cualquier color CSS. Sin él usa el fondo del lienzo. */
  color?: AuColor
  /** Borde de 1px. Pasa un color CSS para cambiarlo. */
  border?: boolean | string
  /** Sombra de 0 a 5. */
  elevation?: number | string
  /** Radio: `sm`, `md`, `lg`, `xl`, `full`, un número en px o `false` para esquinas rectas. */
  rounded?: AuRounded
  /** Esquinas rectas (equivale a `rounded="0"`). */
  tile?: boolean
  /** Posición CSS. */
  position?: 'static' | 'relative' | 'fixed' | 'absolute' | 'sticky'
  /** Etiqueta HTML del elemento raíz. */
  tag?: string
}
const props = withDefaults(defineProps<SheetProps>(), { tag: 'div', border: false, rounded: undefined })

const colorAttrs = useColor(() => props.color)
const dims = useDimensions(props)
const style = computed<CSSProperties>(() => ({
  ...dims.value,
  ...(props.color ? colorAttrs.value.style : {}),
  borderRadius: props.tile ? '0' : roundedValue(props.rounded),
  boxShadow: elevationShadow(props.elevation),
  borderColor: typeof props.border === 'string' && props.border ? props.border : undefined,
  position: props.position,
}))
</script>

<template>
  <component
    :is="tag"
    class="au-sheet"
    :class="[color ? [...colorAttrs.class, 'au-sheet--colored'] : null, { 'au-sheet--border': border !== false }]"
    :style="style"
  >
    <slot />
  </component>
</template>

<style>
.au-sheet { display: block; min-width: 0; border-radius: var(--au-radius-lg); background: var(--au-bg-canvas); color: var(--au-text); }
.au-sheet--border { border: 1px solid var(--au-border-strong); }
.au-sheet--colored { background: var(--au-c); color: var(--au-c-on); }
.au-sheet--colored.au-color--neutral { background: var(--au-bg-panel); color: var(--au-text); }
</style>
