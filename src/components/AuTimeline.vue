<script setup lang="ts">
import { computed, provide } from 'vue'
import { AuTimelineKey } from './timeline'
import { toUnit } from './util'
import { useColorValue } from './color'

/**
 * Línea de tiempo vertical u horizontal: historial de un pedido, actividad, versiones, pasos.
 * Cada `AuTimelineItem` lleva un punto (o icono) sobre la línea; el contenido va a un lado
 * y el slot `opposite` al otro. Sin `side`, los elementos se alternan a ambos lados.
 */

const props = withDefaults(
  defineProps<{
    /** Eje de la línea. */
    direction?: 'vertical' | 'horizontal'
    /** Lado del contenido para todos los elementos. Sin él, se alternan. */
    side?: 'start' | 'end'
    /** Alinea el punto con el inicio del contenido (`start`) o con su centro. */
    align?: 'center' | 'start'
    /** `center` pone la línea en el centro; `auto` la acerca al lado sin contenido opuesto. */
    justify?: 'auto' | 'center'
    /** Color de la línea. */
    lineColor?: string
    /** Grosor de la línea en px. */
    lineThickness?: number | string
    /** Hueco entre la línea y cada punto. */
    lineInset?: number | string
    /** Recorta la línea antes del primer punto (`start`), tras el último (`end`) o ambos. */
    truncateLine?: 'start' | 'end' | 'both'
    /** Color de los puntos. */
    dotColor?: string
    /** Puntos rellenos de color. */
    fillDot?: boolean
    /** Tamaño de los puntos. */
    size?: 'sm' | 'md' | 'lg'
    /** `compact` quita el lado opuesto y junta los elementos. */
    density?: 'default' | 'compact'
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { direction: 'vertical', align: 'center', justify: 'auto', lineThickness: 2, density: 'default', size: 'md', tag: 'div' },
)

const toCss = useColorValue()
provide(AuTimelineKey, {
  direction: computed(() => props.direction),
  side: computed(() => (props.density === 'compact' ? props.side ?? 'end' : props.side)),
  density: computed(() => props.density),
  dotColor: computed(() => props.dotColor),
  fillDot: computed(() => props.fillDot),
  lineInset: computed(() => props.lineInset),
  size: computed(() => props.size),
})
</script>

<template>
  <component
    :is="tag"
    class="au-timeline"
    :class="[
      `au-timeline--${direction}`,
      `au-timeline--align-${align}`,
      `au-timeline--justify-${justify}`,
      `au-timeline--${density}`,
      side ? `au-timeline--side-${side}` : 'au-timeline--alternate',
      truncateLine ? `au-timeline--truncate-${truncateLine}` : null,
    ]"
    :style="{ '--_line': toCss(lineColor), '--_thick': toUnit(lineThickness) }"
    role="list"
  >
    <slot />
  </component>
</template>

<style>
.au-timeline { display: grid; grid-auto-flow: row; padding: 0; }
.au-timeline--vertical { grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); }
.au-timeline--vertical.au-timeline--justify-auto.au-timeline--side-end,
.au-timeline--vertical.au-timeline--compact { grid-template-columns: auto auto minmax(0, 1fr); }
.au-timeline--vertical.au-timeline--justify-auto.au-timeline--side-start { grid-template-columns: minmax(0, 1fr) auto auto; }
.au-timeline--horizontal { grid-auto-flow: column; grid-template-rows: minmax(0, 1fr) auto minmax(0, 1fr); overflow-x: auto; }
</style>
