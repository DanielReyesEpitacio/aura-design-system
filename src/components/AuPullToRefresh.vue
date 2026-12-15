<script setup lang="ts">
import { computed, ref } from 'vue'
import AuIcon from './AuIcon.vue'
import AuSpinner from './AuSpinner.vue'
import { useLocale } from './locale'

/**
 * Deslizar hacia abajo para actualizar. Cuando el contenido está arriba del todo y el usuario
 * tira hacia abajo más allá del umbral, emite `load` con `done()`: llámalo cuando termines de cargar.
 * Funciona con el dedo y con el ratón.
 *
 * ```vue
 * <AuPullToRefresh @load="async ({ done }) => { await recargar(); done() }">
 *   <AuList :items="mensajes" />
 * </AuPullToRefresh>
 * ```
 */
const props = withDefaults(
  defineProps<{
    /** No responde al gesto. */
    disabled?: boolean
    /** Distancia en px que hay que tirar para actualizar. */
    pullDownThreshold?: number
  }>(),
  { pullDownThreshold: 64 },
)
const emit = defineEmits<{
  /** Se soltó pasado el umbral. Llama a `done()` al terminar. */
  load: [payload: { done: () => void }]
}>()
defineSlots<{
  default?: () => unknown
  /** Indicador que aparece arriba al tirar. */
  pullDownPanel?: (scope: { canRefresh: boolean; goingUp: boolean; refreshing: boolean }) => unknown
}>()

const { t } = useLocale()
const root = ref<HTMLElement | null>(null)
const pull = ref(0)
const refreshing = ref(false)
const goingUp = ref(false)
const dragging = ref(false)
const canRefresh = computed(() => pull.value >= props.pullDownThreshold)

let startY = 0
let lastDistance = 0
let active = false

const content = ref<HTMLElement | null>(null)
/**
 * `true` si el contenido está arriba del todo. Con alto propio (el componente es la zona con scroll)
 * mira solo su scroll; si envuelve la página, mira el contenedor con scroll más cercano.
 */
function atTop() {
  const el = root.value
  const box = content.value
  if (!el || !box) return false
  // Alto propio: el contenido desborda (hay scroll) o sobra espacio (el alto lo fija quien lo usa).
  const natural = Array.from(box.children).reduce((h, c) => h + c.getBoundingClientRect().height, 0)
  const ownHeight = box.scrollHeight > box.clientHeight + 1 || natural + 1 < box.clientHeight
  if (ownHeight) return box.scrollTop <= 0
  let parent = el.parentElement
  while (parent) {
    const oy = getComputedStyle(parent).overflowY
    if ((oy === 'auto' || oy === 'scroll') && parent.scrollHeight > parent.clientHeight) return parent.scrollTop <= 0
    parent = parent.parentElement
  }
  return (document.scrollingElement?.scrollTop ?? window.scrollY) <= 0
}
function begin(y: number) {
  if (props.disabled || refreshing.value || !atTop()) return
  active = true
  startY = y
  lastDistance = 0
}
function move(y: number, e: Event) {
  if (!active) return
  const distance = y - startY
  if (distance <= 0) {
    pull.value = 0
    dragging.value = false
    return
  }
  if (e.cancelable) e.preventDefault()
  dragging.value = true
  goingUp.value = distance < lastDistance
  lastDistance = distance
  // Resistencia: cuanto más tiras, menos avanza.
  const max = props.pullDownThreshold * 1.6
  pull.value = max * (1 - Math.exp(-distance / max))
}
function end() {
  if (!active) return
  active = false
  dragging.value = false
  if (!canRefresh.value) {
    pull.value = 0
    return
  }
  refreshing.value = true
  pull.value = props.pullDownThreshold
  emit('load', {
    done: () => {
      refreshing.value = false
      pull.value = 0
    },
  })
}

function onTouchStart(e: TouchEvent) {
  begin(e.touches[0]!.clientY)
}
function onTouchMove(e: TouchEvent) {
  move(e.touches[0]!.clientY, e)
}
function onMouseDown(e: MouseEvent) {
  if (e.button !== 0) return
  begin(e.clientY)
  if (!active) return
  const onMove = (ev: MouseEvent) => move(ev.clientY, ev)
  const onUp = () => {
    window.removeEventListener('mousemove', onMove)
    window.removeEventListener('mouseup', onUp)
    end()
  }
  window.addEventListener('mousemove', onMove)
  window.addEventListener('mouseup', onUp)
}
</script>

<template>
  <div
    ref="root"
    class="au-ptr"
    :class="{ 'au-ptr--dragging': dragging, 'au-ptr--disabled': disabled }"
    @touchstart.passive="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="end"
    @touchcancel="end"
    @mousedown="onMouseDown"
  >
    <div class="au-ptr__panel" :style="{ height: `${pull}px` }" :aria-hidden="pull === 0 && !refreshing">
      <slot name="pullDownPanel" :can-refresh="canRefresh" :going-up="goingUp" :refreshing="refreshing">
        <div class="au-ptr__indicator" role="status" :aria-live="refreshing ? 'polite' : 'off'">
          <AuSpinner v-if="refreshing" :size="18" :label="t('pull.refreshing')" />
          <AuIcon v-else name="arrow-down" class="au-ptr__arrow" :class="{ 'au-ptr__arrow--ready': canRefresh }" />
          <span class="au-ptr__text">{{ refreshing ? t('pull.refreshing') : canRefresh ? t('pull.release') : t('pull.pull') }}</span>
        </div>
      </slot>
    </div>
    <div ref="content" class="au-ptr__content">
      <slot />
    </div>
  </div>
</template>

<style>
.au-ptr { position: relative; display: flex; flex-direction: column; overflow: hidden; }
.au-ptr__panel { flex: none; }
.au-ptr__content { flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior-y: contain; }
.au-ptr__panel { display: flex; align-items: flex-end; justify-content: center; overflow: hidden; transition: height var(--au-duration-medium) var(--au-ease-out, var(--au-ease)); }
.au-ptr--dragging .au-ptr__panel { transition: none; }
.au-ptr--dragging { user-select: none; }
.au-ptr__indicator { display: flex; align-items: center; gap: 8px; padding: 8px 0 12px; color: var(--au-text-secondary); font-size: var(--au-text-sm); white-space: nowrap; }
.au-ptr__arrow { transition: transform var(--au-duration) var(--au-ease); }
.au-ptr__arrow--ready { transform: rotate(180deg); color: var(--au-accent); }
@media (prefers-reduced-motion: reduce) { .au-ptr__panel, .au-ptr__arrow { transition: none; } }
</style>
