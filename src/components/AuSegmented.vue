<script setup lang="ts" generic="T">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { ToggleGroup, ToggleRoot } from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import { useColor, type AuColor } from './color'

/**
 * Control segmentado sobre ToggleGroup: cambiar de vista, filtrar, alinear.
 * Con `multiple` funciona como grupo de interruptores (negrita/cursiva…).
 * En selección única, una pastilla se desliza hasta la opción elegida.
 */
const props = withDefaults(
  defineProps<{
    options: { label?: string; value: T; icon?: IconName; disabled?: boolean }[]
    multiple?: boolean
    size?: 'sm' | 'md'
    label?: string
    block?: boolean
    /** Color de la opción elegida (del sistema, del tema o CSS). Sin él, la opción elegida es una tarjeta clara. */
    color?: AuColor
    /** Color del texto de las opciones no elegidas. Sin él, el texto secundario. */
    baseColor?: AuColor
  }>(),
  { size: 'md' },
)
const model = defineModel<T | T[]>()

const selectedAttrs = useColor(() => props.color)
const baseAttrs = useColor(() => props.baseColor)
const isSelected = (value: T) =>
  props.multiple ? Array.isArray(model.value) && model.value.includes(value) : model.value === value
/** Clase y estilo de cada opción según esté elegida o no (sólo si se pasó `color` / `base-color`). */
function itemColor(value: T) {
  if (isSelected(value)) return props.color ? { class: [...selectedAttrs.value.class, 'au-seg__item--colored'], style: selectedAttrs.value.style } : {}
  return props.baseColor ? { class: [...baseAttrs.value.class, 'au-seg__item--base'], style: baseAttrs.value.style } : {}
}

const thumbEl = ref<HTMLElement>()
const thumb = ref({ x: 0, y: 0, w: 0, h: 0, visible: false, ready: false })
function measure() {
  const on = thumbEl.value?.parentElement?.querySelector<HTMLElement>('.au-seg__item[data-state="on"]')
  thumb.value = on
    ? { ...thumb.value, x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight, visible: true }
    : { ...thumb.value, visible: false }
}
let ro: ResizeObserver | undefined
onMounted(async () => {
  await nextTick()
  measure()
  requestAnimationFrame(() => (thumb.value.ready = true)) // la primera colocación no se anima
  const root = thumbEl.value?.parentElement
  if (root) {
    ro = new ResizeObserver(measure)
    ro.observe(root)
  }
})
onBeforeUnmount(() => ro?.disconnect())
watch(
  () => [model.value, props.options.map((o) => o.label ?? String(o.value)).join()],
  () => nextTick(measure),
  { flush: 'post' },
)
</script>

<template>
  <ToggleGroup
    v-model="model"
    class="au-seg"
    :class="[`au-seg--${size}`, { 'au-seg--block': block, 'au-seg--single': !multiple }]"
    :multiple="multiple"
    :mandatory="!multiple"
    :label="label"
  >
    <span
      v-if="!multiple"
      ref="thumbEl"
      class="au-seg__thumb"
      :class="color ? [...selectedAttrs.class, 'au-seg__thumb--colored'] : null"
      aria-hidden="true"
      :data-ready="thumb.ready || undefined"
      :data-visible="thumb.visible || undefined"
      :style="[color ? selectedAttrs.style : null, { transform: `translate(${thumb.x}px, ${thumb.y}px)`, width: `${thumb.w}px`, height: `${thumb.h}px` }]"
    />
    <ToggleRoot
      v-for="opt in options"
      :key="String(opt.value)"
      class="au-seg__item"
      :class="itemColor(opt.value).class"
      :style="itemColor(opt.value).style"
      :value="opt.value"
      :disabled="opt.disabled"
      :aria-label="opt.label ? undefined : String(opt.value)"
    >
      <slot name="item" :item="opt" :selected="isSelected(opt.value)">
        <slot name="prepend" :item="opt"><AuIcon v-if="opt.icon" :name="opt.icon" /></slot>
        <span v-if="opt.label || $slots.title"><slot name="title" :item="opt">{{ opt.label }}</slot></span>
      </slot>
    </ToggleRoot>
  </ToggleGroup>
</template>

<style>
.au-seg {
  position: relative;
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border-radius: var(--au-radius-md);
  background: var(--au-bg-sunken);
}
.au-seg--block { display: flex; }
.au-seg--block .au-seg__item { flex: 1; }
.au-seg__item {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: calc(var(--au-control-md) - 4px);
  padding: 0 10px;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: var(--au-text-secondary);
  white-space: nowrap;
  cursor: pointer;
}
.au-seg--sm .au-seg__item { height: calc(var(--au-control-sm) - 4px); padding: 0 8px; font-size: var(--au-text-sm); }
.au-seg__item:hover { color: var(--au-text); }
.au-seg__item[data-state='on'] {
  background: var(--au-bg-canvas);
  color: var(--au-text);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.12), 0 0 0 1px var(--au-border-strong);
}
/* Selección única: el fondo lo pone la pastilla deslizante. */
.au-seg--single .au-seg__item[data-state='on'] { background: transparent; box-shadow: none; }
.au-seg__thumb {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 3px;
  background: var(--au-bg-canvas);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.12), 0 0 0 1px var(--au-border-strong);
  opacity: 0;
  pointer-events: none;
}
.au-seg__thumb[data-visible] { opacity: 1; }
.au-seg__thumb[data-ready] {
  transition:
    transform var(--au-duration-slow) var(--au-ease-in-out),
    width var(--au-duration-slow) var(--au-ease-in-out),
    opacity var(--au-duration-fast) var(--au-ease);
}
/* color / base-color */
.au-seg__item--base:not([data-state='on']),
.au-seg__item--base:not([data-state='on']):hover { color: var(--au-c-text); }
.au-seg__item.au-seg__item--colored[data-state='on'] { background: var(--au-c); color: var(--au-c-on); box-shadow: none; }
.au-seg--single .au-seg__item.au-seg__item--colored[data-state='on'] { background: transparent; }
.au-seg__thumb.au-seg__thumb--colored { background: var(--au-c); box-shadow: 0 1px 2px rgb(0 0 0 / 0.16); }

.au-seg__item:focus-visible { outline: 2px solid var(--au-focus); outline-offset: 0; }
.au-seg__item[data-disabled] { color: var(--au-text-disabled); cursor: default; }
</style>
