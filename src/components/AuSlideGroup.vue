<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import { createGroup, type GroupProps } from './group'
import { AuSlideGroupKey } from './groups'
import { useDisplay } from '../display'

/**
 * Fila desplazable con flechas y selección: categorías, filtros, tarjetas en horizontal.
 * Cada hijo es un `AuSlideGroupItem`; al elegirlo se desplaza para que quede a la vista.
 */
const props = withDefaults(
  defineProps<GroupProps & {
    /** Cuándo se ven las flechas: `true` (si hay desbordamiento), `'always'`, `'desktop'`, `'mobile'` o `false`. */
    showArrows?: boolean | 'always' | 'desktop' | 'mobile'
    /** Centra el elemento elegido. */
    centerActive?: boolean
    /** Dirección de desplazamiento. */
    direction?: 'horizontal' | 'vertical'
    nextIcon?: IconName
    prevIcon?: IconName
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { showArrows: true, direction: 'horizontal', tag: 'div' },
)
const model = defineModel<unknown>()
const group = createGroup(props, model, AuSlideGroupKey)
const display = useDisplay()

const content = ref<HTMLElement>()
const isOverflowing = shallowRef(false)
const atStart = shallowRef(true)
const atEnd = shallowRef(true)
const horizontal = computed(() => props.direction === 'horizontal')

function measure() {
  const el = content.value
  if (!el) return
  const pos = horizontal.value ? el.scrollLeft : el.scrollTop
  const size = horizontal.value ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight
  isOverflowing.value = size > 1
  atStart.value = pos <= 1
  atEnd.value = pos >= size - 1
}
let observer: ResizeObserver | undefined
onMounted(() => {
  measure()
  if (typeof ResizeObserver === 'undefined' || !content.value) return
  observer = new ResizeObserver(measure)
  observer.observe(content.value)
  for (const child of content.value.children) observer.observe(child)
})
onBeforeUnmount(() => observer?.disconnect())

const hasArrows = computed(() => {
  switch (props.showArrows) {
    case 'always': return true
    case 'desktop': return !display.mobile.value
    case 'mobile': return display.mobile.value || isOverflowing.value
    case false: return false
    default: return isOverflowing.value
  }
})

function scrollBy(dir: 1 | -1) {
  const el = content.value
  if (!el) return
  const amount = (horizontal.value ? el.clientWidth : el.clientHeight) * 0.8 * dir
  el.scrollBy(horizontal.value ? { left: amount, behavior: 'smooth' } : { top: amount, behavior: 'smooth' })
}
/** Desplaza al elemento elegido. */
function scrollToSelected() {
  const item = group.items.value[group.selectedIndex.value]
  const el = item?.el.value
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: props.centerActive ? 'center' : 'nearest' })
}
watch(() => group.selectedIndex.value, () => nextTick(scrollToSelected))

defineExpose({ scrollTo: scrollBy, scrollToSelected, next: group.next, prev: group.prev })
</script>

<template>
  <component :is="tag" class="au-slide-group" :class="[`au-slide-group--${direction}`, { 'au-slide-group--arrows': hasArrows }]">
    <div v-if="hasArrows" class="au-slide-group__prev" :class="{ 'au-slide-group__arrow--disabled': atStart }">
      <slot name="prev" :disabled="atStart" :scroll="() => scrollBy(-1)">
        <button type="button" class="au-slide-group__arrow" aria-label="Anterior" :disabled="atStart" @click="scrollBy(-1)">
          <AuIcon :name="prevIcon ?? (horizontal ? 'chevron-left' : 'chevron-up')" />
        </button>
      </slot>
    </div>
    <div ref="content" class="au-slide-group__content" @scroll.passive="measure">
      <slot :is-selected="group.isSelected" :select="group.select" :next="group.next" :prev="group.prev" :selected="group.selected.value" />
    </div>
    <div v-if="hasArrows" class="au-slide-group__next" :class="{ 'au-slide-group__arrow--disabled': atEnd }">
      <slot name="next" :disabled="atEnd" :scroll="() => scrollBy(1)">
        <button type="button" class="au-slide-group__arrow" aria-label="Siguiente" :disabled="atEnd" @click="scrollBy(1)">
          <AuIcon :name="nextIcon ?? (horizontal ? 'chevron-right' : 'chevron-down')" />
        </button>
      </slot>
    </div>
  </component>
</template>

<style>
.au-slide-group { display: flex; align-items: center; max-width: 100%; min-width: 0; }
.au-slide-group--vertical { flex-direction: column; max-height: 100%; }
.au-slide-group__content { display: flex; flex: 1 1 auto; gap: 8px; min-width: 0; overflow: auto; scrollbar-width: none; scroll-behavior: smooth; }
.au-slide-group__content::-webkit-scrollbar { display: none; }
.au-slide-group--vertical .au-slide-group__content { flex-direction: column; }
.au-slide-group__prev,
.au-slide-group__next { display: flex; flex: none; }
.au-slide-group__arrow {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: var(--au-radius-md);
  background: none;
  color: var(--au-icon);
  cursor: pointer;
}
.au-slide-group__arrow:hover:not(:disabled) { background: var(--au-bg-hover); }
.au-slide-group__arrow:disabled { opacity: 0.35; cursor: default; }
@media (prefers-reduced-motion: reduce) { .au-slide-group__content { scroll-behavior: auto; } }
</style>
