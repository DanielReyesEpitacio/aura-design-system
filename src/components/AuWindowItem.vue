<script setup lang="ts">
import { computed, inject, ref, shallowRef, watch } from 'vue'
import { useGroupItem } from './group'
import { AuWindowKey } from './groups'
import { AuWindowStateKey } from './window'

/**
 * Elemento de `AuWindow` o `AuCarousel`. Sólo se ve cuando es el elegido.
 * Por defecto no se pinta hasta que se muestra por primera vez (usa `eager` para lo contrario).
 */
const props = defineProps<{
  /** Valor en el `v-model` de la ventana. Por defecto, su posición. */
  value?: unknown
  disabled?: boolean
  /** Pinta el contenido aunque aún no se haya mostrado. */
  eager?: boolean
  /** Transición al avanzar: nombre CSS o `false` para ninguna. Por defecto, deslizar. */
  transition?: string | false
  /** Transición al retroceder. */
  reverseTransition?: string | false
  /** Clase cuando está visible. */
  selectedClass?: string
}>()

const el = ref<HTMLElement>()
const item = useGroupItem(AuWindowKey, { value: () => props.value, disabled: () => props.disabled, el })
const state = inject(AuWindowStateKey, null)
const isActive = computed(() => !!item?.isSelected.value)
const booted = shallowRef(isActive.value)
watch(isActive, (v) => v && (booted.value = true))

const transitionName = computed(() => {
  const reversed = !!state?.isReversed.value
  const custom = reversed ? props.reverseTransition ?? props.transition : props.transition
  if (custom === false) return undefined
  if (custom) return custom
  const axis = state?.direction.value === 'vertical' ? 'y' : 'x'
  return `au-window-${axis}${reversed ? '-reverse' : ''}`
})

const hooks = {
  onBeforeEnter: () => state && state.transitionCount.value++,
  onEnter: (node: Element) => state && (state.transitionHeight.value = `${(node as HTMLElement).clientHeight}px`),
  onAfterEnter: () => state && (state.transitionCount.value = Math.max(0, state.transitionCount.value - 1)),
  onEnterCancelled: () => state && (state.transitionCount.value = Math.max(0, state.transitionCount.value - 1)),
}
</script>

<template>
  <Transition :name="transitionName" :css="!!transitionName" v-bind="hooks">
    <div
      v-show="isActive"
      ref="el"
      class="au-window-item"
      :class="isActive && (selectedClass ?? item?.selectedClass.value)"
      :aria-hidden="!isActive || undefined"
    >
      <slot v-if="booted || eager" />
    </div>
  </Transition>
</template>

<style>
.au-window-item { width: 100%; }
</style>
