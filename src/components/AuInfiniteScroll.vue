<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import AuButton from './AuButton.vue'
import AuSpinner from './AuSpinner.vue'
import { toUnit, type DimensionProps } from './util'
import { useColorValue } from './color'

/**
 * Carga más contenido al llegar al final (o al principio) del scroll.
 * Escucha `@load` y llama a `done()` con el resultado:
 * `'ok'` (hay más), `'empty'` (no hay más), `'error'` o `'loading'` (sigue cargando).
 */
export type InfiniteScrollStatus = 'ok' | 'empty' | 'loading' | 'error'
export type InfiniteScrollSide = 'start' | 'end'

const props = withDefaults(
  defineProps<DimensionProps & {
    /** Por qué lado se carga: `end` (abajo/derecha), `start` o `both`. */
    side?: InfiniteScrollSide | 'both'
    /** `intersect`: carga sola al llegar; `manual`: muestra un botón «Cargar más». */
    mode?: 'intersect' | 'manual'
    /** Dirección del scroll. */
    direction?: 'vertical' | 'horizontal'
    /** Distancia en px al borde a la que empieza a cargar. */
    margin?: number | string
    /** Texto del botón en modo manual. */
    loadMoreText?: string
    /** Texto cuando ya no hay más. */
    emptyText?: string
    /** Color del indicador de carga. */
    color?: string
    /** Etiqueta HTML del contenedor. */
    tag?: string
  }>(),
  { side: 'end', mode: 'intersect', direction: 'vertical', margin: 0, loadMoreText: 'Cargar más', emptyText: 'No hay más elementos', tag: 'div' },
)
const emit = defineEmits<{
  /** Pide más contenido. Llama a `done(estado)` al terminar. */
  load: [payload: { side: InfiniteScrollSide; done: (status: InfiniteScrollStatus) => void }]
}>()

const toCss = useColorValue()
const root = ref<HTMLElement>()
const startSentinel = ref<HTMLElement>()
const endSentinel = ref<HTMLElement>()
const status = shallowRef<Record<InfiniteScrollSide, InfiniteScrollStatus>>({ start: 'ok', end: 'ok' })
const hasStart = computed(() => props.side === 'start' || props.side === 'both')
const hasEnd = computed(() => props.side === 'end' || props.side === 'both')
const scrollable = computed(() => props.height != null || props.maxHeight != null)

let previousSize = 0
function load(side: InfiniteScrollSide) {
  if (status.value[side] === 'loading' || status.value[side] === 'empty') return
  status.value = { ...status.value, [side]: 'loading' }
  const el = root.value
  previousSize = el ? (props.direction === 'vertical' ? el.scrollHeight : el.scrollWidth) : 0
  emit('load', {
    side,
    done: (result) => {
      status.value = { ...status.value, [side]: result }
      nextTick(() => {
        // Al añadir por el principio, conserva la posición visual.
        if (side === 'start' && el && result === 'ok') {
          const size = props.direction === 'vertical' ? el.scrollHeight : el.scrollWidth
          if (props.direction === 'vertical') el.scrollTop += size - previousSize
          else el.scrollLeft += size - previousSize
        }
        // Si el contenido aún no llena el hueco, sigue pidiendo.
        if (result === 'ok' && props.mode === 'intersect') recheck(side)
      })
    },
  })
}

let observer: IntersectionObserver | undefined
const visibleSides = new Set<InfiniteScrollSide>()
function recheck(side: InfiniteScrollSide) {
  if (visibleSides.has(side)) load(side)
}
onMounted(() => {
  if (props.mode !== 'intersect' || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const side = (entry.target as HTMLElement).dataset.side as InfiniteScrollSide
        if (entry.isIntersecting) {
          visibleSides.add(side)
          load(side)
        } else visibleSides.delete(side)
      }
    },
    { root: scrollable.value ? root.value : null, rootMargin: `${toUnit(props.margin) ?? '0px'}` },
  )
  if (startSentinel.value) observer.observe(startSentinel.value)
  if (endSentinel.value) observer.observe(endSentinel.value)
})
onBeforeUnmount(() => observer?.disconnect())

/** Reinicia el estado de un lado (o de los dos), p. ej. tras cambiar un filtro. */
function reset(side?: InfiniteScrollSide) {
  status.value = side ? { ...status.value, [side]: 'ok' } : { start: 'ok', end: 'ok' }
  nextTick(() => (side ? recheck(side) : (recheck('start'), recheck('end'))))
}
defineExpose({ reset, status })
</script>

<template>
  <component
    :is="tag"
    ref="root"
    class="au-infinite-scroll"
    :class="[`au-infinite-scroll--${direction}`, { 'au-infinite-scroll--scrollable': scrollable }]"
    :style="{ height: toUnit(height), maxHeight: toUnit(maxHeight), width: toUnit(width) }"
  >
    <div v-if="hasStart" ref="startSentinel" class="au-infinite-scroll__side" data-side="start">
      <template v-if="status.start === 'loading'">
        <slot name="loading" side="start" :props="{ color }"><AuSpinner :style="{ color: toCss(color) }" /></slot>
      </template>
      <template v-else-if="status.start === 'error'">
        <slot name="error" side="start" :props="{ onClick: () => load('start') }"><AuButton size="sm" variant="text" @click="load('start')">Reintentar</AuButton></slot>
      </template>
      <template v-else-if="status.start === 'empty'"><slot name="empty" side="start">{{ emptyText }}</slot></template>
      <template v-else-if="mode === 'manual'">
        <slot name="load-more" side="start" :props="{ onClick: () => load('start') }"><AuButton size="sm" variant="text" @click="load('start')">{{ loadMoreText }}</AuButton></slot>
      </template>
    </div>
    <slot />
    <div v-if="hasEnd" ref="endSentinel" class="au-infinite-scroll__side" data-side="end">
      <template v-if="status.end === 'loading'">
        <slot name="loading" side="end" :props="{ color }"><AuSpinner :style="{ color: toCss(color) }" /></slot>
      </template>
      <template v-else-if="status.end === 'error'">
        <slot name="error" side="end" :props="{ onClick: () => load('end') }"><AuButton size="sm" variant="text" @click="load('end')">Reintentar</AuButton></slot>
      </template>
      <template v-else-if="status.end === 'empty'"><slot name="empty" side="end">{{ emptyText }}</slot></template>
      <template v-else-if="mode === 'manual'">
        <slot name="load-more" side="end" :props="{ onClick: () => load('end') }"><AuButton size="sm" variant="text" @click="load('end')">{{ loadMoreText }}</AuButton></slot>
      </template>
    </div>
  </component>
</template>

<style>
.au-infinite-scroll { display: flex; flex-direction: column; }
.au-infinite-scroll--horizontal { flex-direction: row; }
.au-infinite-scroll--scrollable.au-infinite-scroll--vertical { overflow-y: auto; }
.au-infinite-scroll--scrollable.au-infinite-scroll--horizontal { overflow-x: auto; }
.au-infinite-scroll__side { display: flex; align-items: center; justify-content: center; min-height: 1px; padding: 8px; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.au-infinite-scroll__side:empty { padding: 0; }
</style>
