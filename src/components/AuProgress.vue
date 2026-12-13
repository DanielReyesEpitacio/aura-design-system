<script setup lang="ts">
import { useColor, type AuColor } from './color'
import { ProgressRoot, ProgressTrack, ProgressFill } from '@vuetify/v0'

/** Barra de progreso. Sin `modelValue` es indeterminada. */
const props = withDefaults(
  defineProps<{ label?: string; showValue?: boolean; color?: AuColor; size?: 'sm' | 'md' }>(),
  { color: 'primary', size: 'md' },
)
const colorAttrs = useColor(() => props.color)
const model = defineModel<number>()
</script>

<template>
  <div class="au-progress" :class="[`au-progress--${size}`, colorAttrs.class]" :style="colorAttrs.style">
    <div v-if="label || showValue || $slots.label" class="au-progress__head">
      <span><slot name="label" :value="model">{{ label }}</slot></span>
      <span v-if="showValue && model != null" class="au-progress__value"><slot name="value" :value="model">{{ Math.round(model) }}%</slot></span>
    </div>
    <ProgressRoot v-model="model" :max="100">
      <ProgressTrack class="au-progress__track">
        <ProgressFill class="au-progress__fill" />
      </ProgressTrack>
    </ProgressRoot>
    <slot :value="model" />
  </div>
</template>

<style>
.au-progress { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.au-progress__head { display: flex; justify-content: space-between; font-size: var(--au-text-sm); }
.au-progress__value { color: var(--au-text-secondary); font-variant-numeric: tabular-nums; }
.au-progress__track { position: relative; height: 6px; border-radius: var(--au-radius-full); background: var(--au-bg-sunken); overflow: hidden; }
.au-progress--sm .au-progress__track { height: 4px; }
.au-progress__fill { height: 100%; border-radius: inherit; background: var(--au-c); transition: width var(--au-duration-slow) var(--au-ease-out); }
.au-progress__fill[data-state='indeterminate'] { width: 35%; animation: au-indeterminate 1.3s var(--au-ease) infinite; }
@keyframes au-indeterminate { from { transform: translateX(-100%); } to { transform: translateX(300%); } }
</style>
