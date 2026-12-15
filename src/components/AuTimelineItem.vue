<script setup lang="ts">
import { computed, getCurrentInstance, inject, onMounted, shallowRef } from 'vue'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import { AuTimelineKey } from './timeline'
import { elevationShadow, toUnit } from './util'
import { useColorValue } from './color'

/** Elemento de `AuTimeline`: punto o icono en la línea, contenido y lado opuesto. */
const props = defineProps<{
  /** Color del punto (color del tema `primary`… o CSS). */
  dotColor?: string
  /** Punto relleno. */
  fillDot?: boolean
  /** Sin punto (sólo la línea). */
  hideDot?: boolean
  /** Icono dentro del punto. */
  icon?: IconName
  /** Color del icono. */
  iconColor?: string
  /** Tamaño del punto. */
  size?: 'sm' | 'md' | 'lg'
  /** Sombra del punto 0–5. */
  elevation?: number | string
  /** Hueco entre la línea y este punto. */
  lineInset?: number | string
  /** Oculta el slot `opposite`. */
  hideOpposite?: boolean
  /** Fuerza el lado del contenido para este elemento. */
  side?: 'start' | 'end'
  /** Ancho / alto mínimo del contenido. */
  width?: number | string
  /** Etiqueta HTML del elemento raíz. */
  tag?: string
}>()

const toCss = useColorValue()
const timeline = inject(AuTimelineKey, null)
// Posición entre hermanos para alternar lados.
const index = shallowRef(0)
const instance = getCurrentInstance()
onMounted(() => {
  const el = instance?.subTree.el as HTMLElement | undefined
  if (el?.parentElement) index.value = [...el.parentElement.children].filter((c) => c.classList.contains('au-timeline-item')).indexOf(el)
})

const side = computed(() => props.side ?? timeline?.side.value ?? (index.value % 2 === 0 ? 'end' : 'start'))
const size = computed(() => props.size ?? timeline?.size.value ?? 'md')
const dot = computed(() => props.dotColor ?? timeline?.dotColor.value)
const dotColor = computed(() => toCss(dot.value))
const filled = computed(() => props.fillDot ?? timeline?.fillDot.value ?? false)
const inset = computed(() => toUnit(props.lineInset ?? timeline?.lineInset.value))
const compact = computed(() => timeline?.density.value === 'compact')
</script>

<template>
  <component
    :is="tag ?? 'div'"
    class="au-timeline-item"
    :class="[`au-timeline-item--${side}`, `au-timeline-item--${size}`, { 'au-timeline-item--filled': filled, 'au-timeline-item--no-dot': hideDot }]"
    :style="{ '--_dot': dotColor, '--_inset': inset }"
    role="listitem"
  >
    <div class="au-timeline-item__body" :style="{ minWidth: toUnit(width) }"><slot /></div>
    <div class="au-timeline-item__divider">
      <span class="au-timeline-item__line au-timeline-item__line--before" />
      <span v-if="!hideDot" class="au-timeline-item__dot" :style="{ boxShadow: elevationShadow(elevation) }">
        <slot name="icon"><AuIcon v-if="icon" :name="icon" :size="size === 'sm' ? 10 : 14" :style="{ color: toCss(iconColor) }" /></slot>
      </span>
      <span class="au-timeline-item__line au-timeline-item__line--after" />
    </div>
    <div v-if="!hideOpposite && !compact" class="au-timeline-item__opposite"><slot name="opposite" /></div>
  </component>
</template>

<style>
.au-timeline-item { display: grid; }
.au-timeline--vertical > .au-timeline-item { grid-column: 1 / -1; grid-template-columns: subgrid; }
.au-timeline--vertical > .au-timeline-item > * { grid-row: 1; }
.au-timeline--horizontal > .au-timeline-item { grid-row: 1 / -1; grid-template-rows: subgrid; }
.au-timeline--horizontal > .au-timeline-item > * { grid-column: 1; }
.au-timeline-item__body,
.au-timeline-item__opposite { padding: 0 16px 24px; min-width: 0; }
.au-timeline-item__opposite { color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.au-timeline-item__divider { --_s: 14px; position: relative; display: flex; flex-direction: column; align-items: center; grid-column: 2; }
.au-timeline-item--sm .au-timeline-item__divider { --_s: 10px; }
.au-timeline-item--lg .au-timeline-item__divider { --_s: 28px; }
.au-timeline-item__dot {
  display: grid;
  place-items: center;
  flex: none;
  width: var(--_s);
  height: var(--_s);
  margin: var(--_inset, 0) 0;
  border: 2px solid var(--_dot, var(--au-border-control-hover));
  border-radius: 50%;
  background: var(--au-bg-canvas);
  color: var(--_dot, var(--au-icon));
}
.au-timeline-item:has(.au-icon) .au-timeline-item__dot { --_s: 28px; }
.au-timeline-item--filled .au-timeline-item__dot { background: var(--_dot, var(--au-accent)); border-color: var(--_dot, var(--au-accent)); color: var(--au-on-accent); }
.au-timeline-item__line { flex: 1; width: var(--_thick, 2px); background: var(--_line, var(--au-border-strong)); }
.au-timeline-item__line--before { flex: 0 0 4px; }
.au-timeline--align-center .au-timeline-item__line--before { flex: 0 0 2px; }
.au-timeline--truncate-start .au-timeline-item:first-child .au-timeline-item__line--before,
.au-timeline--truncate-both .au-timeline-item:first-child .au-timeline-item__line--before,
.au-timeline--truncate-end .au-timeline-item:last-child .au-timeline-item__line--after,
.au-timeline--truncate-both .au-timeline-item:last-child .au-timeline-item__line--after { visibility: hidden; }

/* lados: el contenido va en la columna 3 (end) o 1 (start) */
.au-timeline--vertical .au-timeline-item--end > .au-timeline-item__body { grid-column: 3; }
.au-timeline--vertical .au-timeline-item--end > .au-timeline-item__opposite { grid-column: 1; text-align: right; }
.au-timeline--vertical .au-timeline-item--start > .au-timeline-item__body { grid-column: 1; text-align: right; }
.au-timeline--vertical .au-timeline-item--start > .au-timeline-item__opposite { grid-column: 3; }
.au-timeline--vertical .au-timeline-item__body,
.au-timeline--vertical .au-timeline-item__opposite { padding-top: 0; }
.au-timeline--vertical.au-timeline--align-center .au-timeline-item__body { align-self: start; }
.au-timeline--compact .au-timeline-item__body { padding-bottom: 12px; }
.au-timeline--compact .au-timeline-item__divider { grid-column: 1; }
.au-timeline--compact .au-timeline-item > .au-timeline-item__body { grid-column: 2 / -1; text-align: left; }

/* horizontal */
.au-timeline--horizontal .au-timeline-item__divider { grid-column: auto; grid-row: 2; flex-direction: row; }
.au-timeline--horizontal .au-timeline-item__line { width: auto; height: var(--_thick, 2px); }
.au-timeline--horizontal .au-timeline-item__dot { margin: 0 var(--_inset, 0); }
.au-timeline--horizontal .au-timeline-item__body,
.au-timeline--horizontal .au-timeline-item__opposite { padding: 12px 16px; }
.au-timeline--horizontal .au-timeline-item--end > .au-timeline-item__body { grid-row: 3; }
.au-timeline--horizontal .au-timeline-item--end > .au-timeline-item__opposite { grid-row: 1; align-self: end; }
.au-timeline--horizontal .au-timeline-item--start > .au-timeline-item__body { grid-row: 1; align-self: end; }
.au-timeline--horizontal .au-timeline-item--start > .au-timeline-item__opposite { grid-row: 3; }
</style>
