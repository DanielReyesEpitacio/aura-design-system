<script setup lang="ts" generic="T">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { getPropertyFromItem, useDimensions, type DimensionProps } from './util'

/**
 * Lista virtual: sólo pinta las filas visibles (más un margen), así miles de elementos
 * se desplazan con fluidez. Las filas pueden tener alturas distintas: se miden solas.
 */
const props = withDefaults(
  defineProps<DimensionProps & {
    /** Elementos a pintar. */
    items: readonly T[]
    /** Alto (estimado) de cada fila en px. Si todas miden igual, el scroll es exacto desde el inicio. */
    itemHeight?: number | string
    /** Clave única de cada elemento: ruta o función. Por defecto, el índice. */
    itemKey?: string | ((item: T) => unknown)
    /** Filas extra a pintar fuera de la vista, arriba y abajo. */
    overscan?: number
    /**
     * Usa el scroll de la página (o del contenedor con scroll más cercano) en vez del propio.
     * No hace falta `height`.
     */
    renderless?: boolean
  }>(),
  { itemHeight: 48, overscan: 4 },
)
defineSlots<{
  /** Contenido de cada fila. */
  default(props: { item: T; index: number }): unknown
}>()

const root = ref<HTMLElement>()
const dims = useDimensions(props)
const scrollTop = shallowRef(0)
const viewport = shallowRef(0)
/** Alturas medidas por índice. */
const measured = shallowRef<Map<number, number>>(new Map())

const estimate = computed(() => Number(props.itemHeight) || 48)
const offsets = computed(() => {
  const out = new Float64Array(props.items.length + 1)
  for (let i = 0; i < props.items.length; i++) out[i + 1] = out[i]! + (measured.value.get(i) ?? estimate.value)
  return out
})
const total = computed(() => offsets.value[props.items.length] ?? 0)

/** Primer índice cuya fila acaba por debajo de `y` (búsqueda binaria). */
function indexAt(y: number) {
  let lo = 0
  let hi = props.items.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (offsets.value[mid + 1]! <= y) lo = mid + 1
    else hi = mid
  }
  return Math.max(0, lo)
}

const range = computed(() => {
  if (!props.items.length) return { start: 0, end: 0 }
  const start = Math.max(0, indexAt(scrollTop.value) - props.overscan)
  const end = Math.min(props.items.length, indexAt(scrollTop.value + viewport.value) + 1 + props.overscan)
  return { start, end }
})
const visible = computed(() =>
  props.items.slice(range.value.start, range.value.end).map((item, i) => {
    const index = range.value.start + i
    return { item, index, key: props.itemKey ? getPropertyFromItem(item, props.itemKey as never, index) : index }
  }),
)
const padTop = computed(() => offsets.value[range.value.start] ?? 0)
const padBottom = computed(() => total.value - (offsets.value[range.value.end] ?? 0))

/* --- medición de filas --- */
let rowObserver: ResizeObserver | undefined
function measureRows() {
  const el = root.value
  if (!el) return
  const rows = el.querySelectorAll<HTMLElement>(':scope > .au-virtual-scroll__container > [data-index]')
  let changed = false
  const next = new Map(measured.value)
  rows.forEach((row) => {
    const i = Number(row.dataset.index)
    const h = row.offsetHeight
    if (h && next.get(i) !== h) {
      next.set(i, h)
      changed = true
    }
  })
  if (changed) measured.value = next
}

/* --- scroll --- */
let scroller: HTMLElement | Window | undefined
function scrollParent(el: HTMLElement): HTMLElement | Window {
  let node = el.parentElement
  while (node) {
    const { overflowY } = getComputedStyle(node)
    if (/(auto|scroll)/.test(overflowY) && node.scrollHeight > node.clientHeight) return node
    node = node.parentElement
  }
  return window
}
function readScroll() {
  const el = root.value
  if (!el) return
  if (!props.renderless) {
    scrollTop.value = el.scrollTop
    viewport.value = el.clientHeight
    return
  }
  const rect = el.getBoundingClientRect()
  const top = scroller instanceof Window ? 0 : (scroller as HTMLElement).getBoundingClientRect().top
  const height = scroller instanceof Window ? window.innerHeight : (scroller as HTMLElement).clientHeight
  scrollTop.value = Math.max(0, top - rect.top)
  viewport.value = height
}

let frame = 0
const onScroll = () => {
  if (!frame) frame = requestAnimationFrame(() => ((frame = 0), readScroll()))
}

let sizeObserver: ResizeObserver | undefined
onMounted(() => {
  const el = root.value!
  scroller = props.renderless ? scrollParent(el) : el
  scroller.addEventListener('scroll', onScroll, { passive: true })
  if (typeof ResizeObserver !== 'undefined') {
    sizeObserver = new ResizeObserver(onScroll)
    sizeObserver.observe(el)
    rowObserver = new ResizeObserver(() => measureRows())
  }
  readScroll()
  nextTick(measureRows)
})
onBeforeUnmount(() => {
  scroller?.removeEventListener('scroll', onScroll)
  sizeObserver?.disconnect()
  rowObserver?.disconnect()
  cancelAnimationFrame(frame)
})
watch(visible, () =>
  nextTick(() => {
    measureRows()
    rowObserver?.disconnect()
    root.value?.querySelectorAll(':scope > .au-virtual-scroll__container > [data-index]').forEach((r) => rowObserver?.observe(r))
  }),
)
watch(() => props.items.length, () => (measured.value = new Map()))

/** Desplaza hasta la fila `index` (la deja arriba). */
function scrollToIndex(index: number) {
  const y = offsets.value[Math.max(0, Math.min(index, props.items.length))] ?? 0
  if (!props.renderless) root.value?.scrollTo({ top: y })
  else if (scroller instanceof Window) window.scrollTo({ top: root.value!.getBoundingClientRect().top + window.scrollY + y })
  else (scroller as HTMLElement | undefined)?.scrollTo({ top: y })
}
defineExpose({
  scrollToIndex,
  /** Recalcula qué filas se ven (útil si cambia el tamaño fuera del componente). */
  calculateVisibleItems: readScroll,
})
</script>

<template>
  <div ref="root" class="au-virtual-scroll" :class="{ 'au-virtual-scroll--renderless': renderless }" :style="dims">
    <div class="au-virtual-scroll__container" :style="{ paddingTop: `${padTop}px`, paddingBottom: `${padBottom}px` }">
      <div v-for="row in visible" :key="row.key as PropertyKey" class="au-virtual-scroll__item" :data-index="row.index">
        <slot :item="row.item" :index="row.index" />
      </div>
    </div>
  </div>
</template>

<style>
.au-virtual-scroll { display: block; flex: 1 1 auto; max-width: 100%; overflow: auto; position: relative; }
.au-virtual-scroll--renderless { overflow: visible; }
.au-virtual-scroll__container { display: block; }
</style>
