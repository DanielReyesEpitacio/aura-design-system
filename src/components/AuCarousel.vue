<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import AuWindow from './AuWindow.vue'
import AuProgress from './AuProgress.vue'
import type { IconName } from './icons'
import { toUnit } from './util'
import { useColorValue } from './color'

/**
 * Carrusel de imágenes o contenido: un `AuCarouselItem` visible a la vez, con flechas,
 * puntos de navegación, avance automático (`cycle`) y barra de progreso opcional.
 */
const props = withDefaults(
  defineProps<{
    /** Alto del carrusel. */
    height?: number | string
    /** Avanza solo cada `interval` ms. Se pausa al pasar el ratón o con el foco dentro. */
    cycle?: boolean
    /** Milisegundos entre pasos con `cycle`. */
    interval?: number | string
    /** Vuelve al principio al llegar al final. */
    continuous?: boolean
    /** Flechas: `true`, `false` o `'hover'`. */
    showArrows?: boolean | 'hover'
    /** Oculta los puntos de navegación. */
    hideDelimiters?: boolean
    /** Quita la franja oscura detrás de los puntos. */
    hideDelimiterBackground?: boolean
    /** Muestra una barra con el avance (color CSS o `true`). */
    progress?: boolean | string
    /** Color de los puntos. */
    color?: string
    nextIcon?: IconName
    prevIcon?: IconName
    /** Eje de la animación. */
    direction?: 'horizontal' | 'vertical'
    /** Invierte el sentido de la animación. */
    reverse?: boolean
    touch?: boolean
    disabled?: boolean
  }>(),
  { height: 400, interval: 6000, continuous: true, showArrows: true, direction: 'horizontal', touch: true },
)
const model = defineModel<unknown>()
const win = ref<InstanceType<typeof AuWindow>>()

const toCss = useColorValue()
const paused = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
function schedule() {
  clearTimeout(timer)
  if (!props.cycle || paused.value) return
  timer = setTimeout(() => {
    win.value?.next()
    schedule()
  }, Number(props.interval))
}
watch([() => props.cycle, () => props.interval, model, paused], schedule, { immediate: true })
onBeforeUnmount(() => clearTimeout(timer))

const progressValue = computed(() => {
  const g = win.value?.group
  if (!g || !g.items.value.length) return 0
  return ((g.selectedIndex.value + 1) / g.items.value.length) * 100
})
</script>

<template>
  <AuWindow
    ref="win"
    v-model="model"
    class="au-carousel"
    :class="{ 'au-carousel--hide-delimiter-background': hideDelimiterBackground }"
    :style="{ height: toUnit(height) }"
    :continuous="continuous"
    :show-arrows="showArrows"
    :next-icon="nextIcon"
    :prev-icon="prevIcon"
    :direction="direction"
    :reverse="reverse"
    :touch="touch"
    :disabled="disabled"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <slot />
    <template v-if="$slots.prev" #prev="p"><slot name="prev" v-bind="p" /></template>
    <template v-if="$slots.next" #next="p"><slot name="next" v-bind="p" /></template>
    <template #additional="{ group }">
      <div v-if="!hideDelimiters" class="au-carousel__controls" :style="color ? { '--_dot': toCss(color) } : undefined">
        <slot name="item" v-for="(item, i) in group.items.value" :key="item.id" :props="{ onClick: () => group.select(item.value.value), active: group.isSelected(item.id), index: i }" :item="item">
          <button
            type="button"
            class="au-carousel__dot"
            :aria-label="`Ir a la diapositiva ${i + 1} de ${group.items.value.length}`"
            :aria-current="group.isSelected(item.id) || undefined"
            :data-active="group.isSelected(item.id) || undefined"
            @click="group.select(item.value.value)"
          />
        </slot>
      </div>
      <AuProgress v-if="progress" class="au-carousel__progress" :model-value="progressValue" :style="typeof progress === 'string' ? { '--au-accent': progress } : undefined" />
    </template>
  </AuWindow>
</template>

<style>
.au-carousel { width: 100%; border-radius: var(--au-radius-lg); background: var(--au-bg-sunken); }
.au-carousel > .au-window__container,
.au-carousel .au-window-item { height: 100%; }
.au-carousel__controls {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  background: rgb(0 0 0 / 0.25);
}
.au-carousel--hide-delimiter-background .au-carousel__controls { background: none; }
.au-carousel__dot {
  width: 8px;
  height: 8px;
  padding: 0;
  border: 0;
  border-radius: var(--au-radius-full);
  background: var(--_dot, #fff);
  opacity: 0.5;
  cursor: pointer;
  transition: width var(--au-duration-medium) var(--au-ease), opacity var(--au-duration-fast) var(--au-ease);
}
.au-carousel__dot:hover { opacity: 0.8; }
.au-carousel__dot[data-active] { width: 20px; opacity: 1; }
.au-carousel__dot:focus-visible { outline: 2px solid var(--au-focus); outline-offset: 2px; }
.au-carousel__progress { position: absolute; left: 0; right: 0; bottom: 0; }
</style>
