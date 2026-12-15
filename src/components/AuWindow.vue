<script setup lang="ts">
import { computed, provide, ref, shallowRef, watch } from 'vue'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import { createGroup } from './group'
import { AuWindowKey } from './groups'
import { AuWindowStateKey } from './window'

/**
 * Muestra un único `AuWindowItem` a la vez y anima el paso de uno a otro
 * (asistentes, pestañas sin barra, galerías, vistas por pasos).
 * El `v-model` es el `value` del elemento visible (o su posición).
 * Admite flechas, teclado (← →) y deslizar con el dedo.
 */
const props = withDefaults(
  defineProps<{
    /** Al llegar al final vuelve al principio (y al revés). */
    continuous?: boolean
    /** Invierte el sentido de la animación. */
    reverse?: boolean
    /** Eje de la animación. */
    direction?: 'horizontal' | 'vertical'
    /** Flechas: `true`, `false` o `'hover'` (sólo al pasar el ratón). */
    showArrows?: boolean | 'hover'
    nextIcon?: IconName
    prevIcon?: IconName
    /** Cambia con gesto de deslizar. */
    touch?: boolean
    /** Deshabilita la navegación. */
    disabled?: boolean
    /** Permite que no haya ninguno visible. Por defecto siempre hay uno. */
    mandatory?: boolean | 'force'
    /** Clase del elemento visible. */
    selectedClass?: string
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { direction: 'horizontal', touch: true, mandatory: 'force', tag: 'div' },
)
const model = defineModel<unknown>()
const group = createGroup(props, model, AuWindowKey)

const isReversed = shallowRef(false)
const transitionCount = ref(0)
const transitionHeight = ref<string>()
provide(AuWindowStateKey, { isReversed, direction: computed(() => props.direction), transitionCount, transitionHeight })

watch(
  () => group.selectedIndex.value,
  (to, from) => {
    const last = group.items.value.length - 1
    let back = to < from
    if (props.continuous && from === last && to === 0) back = false
    else if (props.continuous && from === 0 && to === last) back = true
    isReversed.value = props.reverse ? !back : back
  },
)

const canPrev = computed(() => props.continuous || group.selectedIndex.value > 0)
const canNext = computed(() => props.continuous || group.selectedIndex.value < group.items.value.length - 1)
const prev = () => !props.disabled && canPrev.value && group.prev(props.continuous)
const next = () => !props.disabled && canNext.value && group.next(props.continuous)

function onKeydown(e: KeyboardEvent) {
  if (e.target !== e.currentTarget) return
  const back = props.direction === 'horizontal' ? 'ArrowLeft' : 'ArrowUp'
  const fwd = props.direction === 'horizontal' ? 'ArrowRight' : 'ArrowDown'
  if (e.key === back) (e.preventDefault(), prev())
  else if (e.key === fwd) (e.preventDefault(), next())
}

let start: { x: number; y: number } | undefined
function onPointerdown(e: PointerEvent) {
  if (props.touch && e.pointerType !== 'mouse') start = { x: e.clientX, y: e.clientY }
}
function onPointerup(e: PointerEvent) {
  if (!start) return
  const dx = e.clientX - start.x
  const dy = e.clientY - start.y
  start = undefined
  const d = props.direction === 'horizontal' ? dx : dy
  if (Math.abs(d) < 40 || Math.abs(props.direction === 'horizontal' ? dy : dx) > Math.abs(d)) return
  if (d < 0) next()
  else prev()
}

defineExpose({ next, prev, group })
</script>

<template>
  <component
    :is="tag"
    class="au-window"
    :class="[`au-window--${direction}`, { 'au-window--arrows-hover': showArrows === 'hover' }]"
    :tabindex="0"
    @keydown="onKeydown"
    @pointerdown="onPointerdown"
    @pointerup="onPointerup"
    @pointercancel="start = undefined"
  >
    <div class="au-window__container" :style="transitionCount ? { height: transitionHeight } : undefined">
      <slot :group="group" :next="next" :prev="prev" />
      <template v-if="showArrows !== false">
        <div class="au-window__controls">
          <slot v-if="canPrev" name="prev" :props="{ onClick: prev, icon: prevIcon }">
            <button type="button" class="au-window__arrow au-window__arrow--prev" aria-label="Anterior" @click="prev">
              <AuIcon :name="prevIcon ?? (direction === 'horizontal' ? 'chevron-left' : 'chevron-up')" />
            </button>
          </slot>
          <span v-else />
          <slot v-if="canNext" name="next" :props="{ onClick: next, icon: nextIcon }">
            <button type="button" class="au-window__arrow au-window__arrow--next" aria-label="Siguiente" @click="next">
              <AuIcon :name="nextIcon ?? (direction === 'horizontal' ? 'chevron-right' : 'chevron-down')" />
            </button>
          </slot>
        </div>
      </template>
    </div>
    <slot name="additional" :group="group" :next="next" :prev="prev" />
  </component>
</template>

<style>
.au-window { position: relative; overflow: hidden; outline: none; }
.au-window:focus-visible { box-shadow: inset 0 0 0 2px var(--au-focus); }
.au-window__container { position: relative; display: flex; flex-direction: column; height: inherit; transition: height var(--au-duration-slow) var(--au-ease-in-out); }
.au-window__controls { position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between; padding: 0 12px; pointer-events: none; }
.au-window--vertical .au-window__controls { flex-direction: column; padding: 12px 0; }
.au-window__arrow {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: color-mix(in srgb, var(--au-bg-elevated) 85%, transparent);
  box-shadow: var(--au-shadow-popup);
  color: var(--au-text);
  cursor: pointer;
  pointer-events: auto;
  transition: opacity var(--au-duration-fast) var(--au-ease), background-color var(--au-duration-instant) var(--au-ease);
}
.au-window__arrow:hover { background: var(--au-bg-elevated); }
.au-window--arrows-hover .au-window__arrow { opacity: 0; }
.au-window--arrows-hover:hover .au-window__arrow,
.au-window--arrows-hover .au-window__arrow:focus-visible { opacity: 1; }

/* Transiciones entre elementos */
.au-window-x-enter-active, .au-window-x-leave-active,
.au-window-x-reverse-enter-active, .au-window-x-reverse-leave-active,
.au-window-y-enter-active, .au-window-y-leave-active,
.au-window-y-reverse-enter-active, .au-window-y-reverse-leave-active { transition: transform var(--au-duration-slow) var(--au-ease-in-out), opacity var(--au-duration-slow) var(--au-ease-in-out); }
.au-window-x-leave-active, .au-window-x-reverse-leave-active,
.au-window-y-leave-active, .au-window-y-reverse-leave-active { position: absolute !important; top: 0; left: 0; width: 100%; }
.au-window-x-enter-from { transform: translateX(100%); }
.au-window-x-leave-to { transform: translateX(-100%); }
.au-window-x-reverse-enter-from { transform: translateX(-100%); }
.au-window-x-reverse-leave-to { transform: translateX(100%); }
.au-window-y-enter-from { transform: translateY(100%); }
.au-window-y-leave-to { transform: translateY(-100%); }
.au-window-y-reverse-enter-from { transform: translateY(-100%); }
.au-window-y-reverse-leave-to { transform: translateY(100%); }
.au-window-fade-enter-active { transition: opacity var(--au-duration-slow) var(--au-ease-out); }
.au-window-fade-leave-active { position: absolute !important; top: 0; left: 0; width: 100%; transition: opacity var(--au-duration-medium) var(--au-ease-in); }
.au-window-fade-enter-from, .au-window-fade-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) {
  .au-window__container * { transition-duration: 1ms !important; }
}
</style>
