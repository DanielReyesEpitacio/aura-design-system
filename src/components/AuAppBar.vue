<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, type CSSProperties } from 'vue'
import { useColor, type AuColor } from './color'
import { useLayoutItem } from './layout'

/**
 * Barra superior de la aplicación, como `v-app-bar`. Dentro de `AuApp` se fija arriba
 * (o abajo con `location="bottom"`) y empuja a `AuMain`; fuera, es una barra normal.
 *
 * ```vue
 * <AuAppBar title="Acme Cloud">
 *   <template #prepend><AuAppBarNavIcon @click="drawer = !drawer" /></template>
 *   <template #append><AuButton variant="text" icon-only icon="bell" /></template>
 * </AuAppBar>
 * ```
 */
const props = withDefaults(
  defineProps<{
    title?: string
    /** Alto en px. Por defecto lo marca `density`. */
    height?: number | string
    /** `default` 48px, `comfortable` 44px, `compact` 40px, `prominent` 64px. */
    density?: 'default' | 'comfortable' | 'compact' | 'prominent'
    /** Muestra la fila del slot `extension`. */
    extended?: boolean
    extensionHeight?: number | string
    /** Color de fondo (con nombre o CSS). Sin color usa el panel del tema. */
    color?: AuColor
    /** Sin borde inferior. */
    flat?: boolean
    /** Con sombra (en vez de borde). */
    elevated?: boolean
    location?: 'top' | 'bottom'
    /** Orden en el layout (menor se coloca antes y ocupa el borde completo). */
    order?: number | string
    absolute?: boolean
    /**
     * Comportamiento al hacer scroll: `hide` se oculta al bajar y vuelve al subir;
     * `elevate` gana sombra en cuanto hay scroll. Se pueden combinar: `"hide elevate"`.
     */
    scrollBehavior?: string
    /** Elemento con scroll que se observa (selector CSS). Por defecto, la ventana. */
    scrollTarget?: string
    /** Píxeles de scroll antes de reaccionar. */
    scrollThreshold?: number | string
    tag?: string
  }>(),
  { density: 'default', extensionHeight: 40, location: 'top', scrollThreshold: 300, tag: 'header' },
)
/** Visible (true) u oculta. Como `v-model` de `v-app-bar`. */
const model = defineModel<boolean>({ default: true })
defineSlots<{
  default?: () => unknown
  prepend?: () => unknown
  title?: () => unknown
  append?: () => unknown
  extension?: () => unknown
}>()

const heights = { default: 48, comfortable: 44, compact: 40, prominent: 64 } as const
const barHeight = computed(() => Number(props.height ?? heights[props.density]))
const extHeight = computed(() => (props.extended ? Number(props.extensionHeight) : 0))
const totalHeight = computed(() => barHeight.value + extHeight.value)

/* Scroll. */
const behaviors = computed(() => new Set((props.scrollBehavior ?? '').split(/\s+/).filter(Boolean)))
const scrolled = ref(false)
const hiddenByScroll = ref(false)
let target: Window | HTMLElement | null = null
let last = 0
function readScroll() {
  return target instanceof Window ? target.scrollY : (target?.scrollTop ?? 0)
}
function onScroll() {
  const y = readScroll()
  scrolled.value = y > 0
  if (behaviors.value.has('hide')) {
    const threshold = Number(props.scrollThreshold)
    if (y < last) hiddenByScroll.value = false
    else if (y > threshold && y > last) hiddenByScroll.value = true
  }
  last = y
}
function bind() {
  unbind()
  if (!behaviors.value.size || typeof window === 'undefined') return
  target = props.scrollTarget ? document.querySelector<HTMLElement>(props.scrollTarget) : window
  target?.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
}
function unbind() {
  target?.removeEventListener('scroll', onScroll)
  target = null
}
onMounted(bind)
onBeforeUnmount(unbind)
watch(() => [props.scrollBehavior, props.scrollTarget], bind)

const visible = computed(() => model.value && !hiddenByScroll.value)

const item = useLayoutItem({
  position: () => props.location,
  size: totalHeight,
  // Al ocultarse por scroll no libera espacio (si no, el contenido daría un salto).
  active: () => model.value,
  order: () => props.order,
  absolute: () => props.absolute,
})

const colorInfo = useColor(() => props.color)
const styles = computed<CSSProperties>(() => ({
  ...(item?.styles.value ?? {}),
  ...(props.color ? colorInfo.value.style : {}),
  height: `${totalHeight.value}px`,
  '--au-appbar-height': `${barHeight.value}px`,
  '--au-appbar-extension-height': `${extHeight.value}px`,
}) as CSSProperties)
</script>

<template>
  <component
    :is="tag"
    class="au-appbar"
    :class="[
      `au-appbar--${location}`,
      `au-appbar--density-${density}`,
      color ? [...colorInfo.class, 'au-appbar--colored'] : null,
      {
        'au-appbar--app': !!item,
        'au-appbar--flat': flat,
        'au-appbar--elevated': elevated || (behaviors.has('elevate') && scrolled),
        'au-appbar--hidden': !visible,
      },
    ]"
    :style="styles"
    :inert="!visible || undefined"
  >
    <div class="au-appbar__content">
      <div v-if="$slots.prepend" class="au-appbar__prepend"><slot name="prepend" /></div>
      <div v-if="title || $slots.title" class="au-appbar__title">
        <slot name="title">{{ title }}</slot>
      </div>
      <slot />
      <div v-if="$slots.append" class="au-appbar__append"><slot name="append" /></div>
    </div>
    <div v-if="extended" class="au-appbar__extension"><slot name="extension" /></div>
  </component>
</template>

<style>
.au-appbar {
  display: flex;
  flex: none;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  overflow: hidden;
  background: var(--au-bg-panel);
  border-bottom: 1px solid var(--au-border);
  color: var(--au-text);
}
.au-appbar--app { width: auto; }
.au-appbar--bottom { border-bottom: 0; border-top: 1px solid var(--au-border); }
.au-appbar--flat { border-color: transparent; }
.au-appbar--elevated { border-color: transparent; box-shadow: var(--au-shadow-popup); }
.au-appbar--colored { background: var(--au-c); color: var(--au-c-on); border-color: transparent; }

.au-appbar__content,
.au-appbar__extension {
  display: flex;
  align-items: center;
  gap: var(--au-space-1);
  min-width: 0;
  padding: 0 var(--au-space-2);
}
.au-appbar__content { flex: none; height: var(--au-appbar-height); }
.au-appbar__extension { flex: none; height: var(--au-appbar-extension-height); }
.au-appbar__prepend,
.au-appbar__append { display: flex; flex: none; align-items: center; gap: var(--au-space-1); }
.au-appbar__append { margin-left: auto; }
.au-appbar__title {
  flex: 0 1 auto;
  min-width: 0;
  margin: 0 var(--au-space-4) 0 var(--au-space-2);
  overflow: hidden;
  font-size: var(--au-text-lg);
  font-weight: var(--au-weight-semibold);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.au-appbar--density-prominent .au-appbar__title { font-size: var(--au-text-xl); }

/* Oculta: se desliza fuera por su borde. */
.au-appbar--hidden.au-appbar--top { transform: translateY(-100%); }
.au-appbar--hidden.au-appbar--bottom { transform: translateY(100%); }
.au-app[data-ready] .au-appbar,
.au-layout[data-ready] .au-appbar {
  transition:
    transform var(--au-duration-slow) var(--au-ease-in-out),
    left var(--au-duration-slow) var(--au-ease-in-out),
    right var(--au-duration-slow) var(--au-ease-in-out),
    box-shadow var(--au-duration-medium) var(--au-ease),
    border-color var(--au-duration-medium) var(--au-ease);
}
</style>
