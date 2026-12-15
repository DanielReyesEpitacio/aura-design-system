<script setup lang="ts">
import { useColorValue } from './color'
import { computed } from 'vue'

/** Mini tendencia sin ejes, para tarjetas KPI y celdas de tabla. */
const props = withDefaults(defineProps<{ data: number[]; width?: number; height?: number; color?: string; area?: boolean }>(), {
  width: 96,
  height: 28,
  color: 'var(--au-chart-1)',
  area: true,
})
const path = computed(() => {
  const min = Math.min(...props.data), max = Math.max(...props.data)
  const sx = (i: number) => (i / Math.max(1, props.data.length - 1)) * (props.width - 4) + 2
  const sy = (v: number) => props.height - 3 - ((v - min) / (max - min || 1)) * (props.height - 6)
  const d = props.data.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join('')
  return { d, a: `${d}L${sx(props.data.length - 1)},${props.height}L${sx(0)},${props.height}Z`, end: [sx(props.data.length - 1), sy(props.data.at(-1) ?? 0)] }
})

/** Colores del tema (`secondary`, `brand`…) o CSS. */
const toCss = useColorValue()
</script>

<template>
  <svg :key="data.join()" class="au-spark" :width="width" :height="height" aria-hidden="true">
    <path v-if="area" class="au-spark__area" :d="path.a" :fill="toCss(color)" fill-opacity="0.12" />
    <path class="au-spark__stroke" pathLength="1" :d="path.d" fill="none" :stroke="toCss(color)" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" />
    <circle class="au-spark__dot" :cx="path.end[0]" :cy="path.end[1]" r="2.5" :fill="color" />
  </svg>
</template>

<style>
.au-spark { display: block; overflow: visible; flex: none; }
</style>
