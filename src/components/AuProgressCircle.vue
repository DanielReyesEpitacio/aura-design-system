<script setup lang="ts">
import { computed } from 'vue'
import { useColor, type AuColor } from './color'

/** Progreso circular para tarjetas y uso de cuota. */
const props = withDefaults(
  defineProps<{ value: number; size?: number; stroke?: number; color?: AuColor; label?: string }>(),
  { size: 56, stroke: 5, color: 'primary' },
)
const colorAttrs = useColor(() => props.color)
const r = computed(() => (props.size - props.stroke) / 2)
const c = computed(() => 2 * Math.PI * r.value)
</script>

<template>
  <span class="au-ring" role="progressbar" :aria-valuenow="value" aria-valuemin="0" aria-valuemax="100" :aria-label="label" :class="colorAttrs.class" :style="[{ width: `${size}px`, height: `${size}px` }, colorAttrs.style ?? {}]">
    <svg :width="size" :height="size">
      <circle :cx="size / 2" :cy="size / 2" :r="r" :stroke-width="stroke" class="au-ring__track" />
      <circle
        :cx="size / 2" :cy="size / 2" :r="r" :stroke-width="stroke"
        class="au-ring__fill"
        :stroke-dasharray="c" :stroke-dashoffset="c * (1 - Math.min(100, Math.max(0, value)) / 100)"
      />
    </svg>
    <span class="au-ring__text"><slot>{{ Math.round(value) }}%</slot></span>
  </span>
</template>

<style>
.au-ring { position: relative; display: inline-grid; place-items: center; flex: none; }
.au-ring svg { position: absolute; inset: 0; transform: rotate(-90deg); }
.au-ring circle { fill: none; }
.au-ring__track { stroke: var(--au-bg-sunken); }
.au-ring__fill { stroke: var(--au-c); stroke-linecap: round; transition: stroke-dashoffset var(--au-duration-slow) var(--au-ease-out); }
.au-ring__text { position: relative; font-size: var(--au-text-sm); font-weight: var(--au-weight-semibold); font-variant-numeric: tabular-nums; }
</style>
