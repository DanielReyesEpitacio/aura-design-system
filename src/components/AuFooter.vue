<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, type CSSProperties } from 'vue'
import { useColor, type AuColor } from './color'
import { useLayoutItem } from './layout'

/**
 * Pie, como `v-footer`. Con `app` se fija abajo del layout de `AuApp` y empuja a `AuMain`
 * (su alto se mide solo); sin `app` es un bloque normal al final del contenido.
 */
const props = withDefaults(
  defineProps<{
    /** Forma parte del layout de la app (fijo abajo). */
    app?: boolean
    /** Alto en px (por defecto, el de su contenido). */
    height?: number | string
    color?: AuColor
    /** Sin borde superior. */
    flat?: boolean
    order?: number | string
    absolute?: boolean
    tag?: string
  }>(),
  { tag: 'footer' },
)

const el = ref<HTMLElement>()
const measured = ref(0)
let observer: ResizeObserver | undefined
onMounted(() => {
  if (!el.value || typeof ResizeObserver === 'undefined') return
  observer = new ResizeObserver(([entry]) => {
    measured.value = entry!.borderBoxSize?.[0]?.blockSize ?? (entry!.target as HTMLElement).offsetHeight
  })
  observer.observe(el.value)
})
onBeforeUnmount(() => observer?.disconnect())

const size = computed(() => (props.height != null ? Number(props.height) : measured.value))
// Sólo se registra con `app` (las props no cambian de valor una vez montado en la práctica).
const item = props.app
  ? useLayoutItem({ position: 'bottom', size, order: () => props.order, absolute: () => props.absolute })
  : undefined

const colorInfo = useColor(() => props.color)
const styles = computed<CSSProperties>(() => ({
  ...(item?.styles.value ?? {}),
  ...(props.color ? colorInfo.value.style : {}),
  ...(props.height != null ? { height: `${Number(props.height)}px` } : {}),
}))
</script>

<template>
  <component
    :is="tag"
    ref="el"
    class="au-footer"
    :class="[color ? [...colorInfo.class, 'au-footer--colored'] : null, { 'au-footer--app': !!item, 'au-footer--flat': flat }]"
    :style="styles"
  >
    <slot />
  </component>
</template>

<style>
.au-footer {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--au-space-2);
  min-height: var(--au-control-lg);
  padding: var(--au-space-2) var(--au-space-4);
  background: var(--au-bg-panel);
  border-top: 1px solid var(--au-border);
  color: var(--au-text-secondary);
  font-size: var(--au-text-sm);
}
.au-footer--flat { border-color: transparent; }
.au-footer--colored { background: var(--au-c); color: var(--au-c-on); border-color: transparent; }
.au-app[data-ready] .au-footer--app,
.au-layout[data-ready] .au-footer--app {
  transition:
    left var(--au-duration-slow) var(--au-ease-in-out),
    right var(--au-duration-slow) var(--au-ease-in-out);
}
</style>
