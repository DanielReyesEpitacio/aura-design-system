<script setup lang="ts">
import { computed, ref } from 'vue'
import { seriesColor } from './charts'

/** Proporciones de un total (≤ 6 partes). La leyenda muestra valor y porcentaje. */
const props = withDefaults(
  defineProps<{ data: { label: string; value: number }[]; size?: number; thickness?: number; centerLabel?: string; format?: (v: number) => string }>(),
  { size: 140, thickness: 18, centerLabel: 'Total' },
)
const total = computed(() => props.data.reduce((a, d) => a + d.value, 0))
const r = computed(() => (props.size - props.thickness) / 2)
const c = computed(() => 2 * Math.PI * r.value)
const GAP = 2
const arcs = computed(() => {
  let acc = 0
  return props.data.map((d) => {
    const len = (d.value / (total.value || 1)) * c.value
    const arc = { dash: `${Math.max(0, len - GAP)} ${c.value}`, offset: -acc }
    acc += len
    return arc
  })
})
const hover = ref<number | null>(null)
const fmt = (v: number) => (props.format ? props.format(v) : v.toLocaleString('es'))
const pct = (v: number) => `${((v / (total.value || 1)) * 100).toFixed(1)}%`
</script>

<template>
  <div class="au-donut">
    <div class="au-donut__ring" :style="{ width: `${size}px`, height: `${size}px` }">
      <svg :key="data.map((d) => d.value).join()" class="au-donut__svg" :width="size" :height="size" role="img" :aria-label="data.map((d) => `${d.label} ${pct(d.value)}`).join(', ')">
        <circle
          v-for="(a, i) in arcs" :key="i"
          :cx="size / 2" :cy="size / 2" :r="r" fill="none"
          :stroke="seriesColor(i)" :stroke-width="hover === i ? thickness + 4 : thickness"
          :stroke-dasharray="a.dash" :stroke-dashoffset="a.offset"
          :opacity="hover === null || hover === i ? 1 : 0.4"
          @pointerenter="hover = i" @pointerleave="hover = null"
        />
      </svg>
      <div class="au-donut__center">
        <span class="au-donut__value">{{ hover === null ? fmt(total) : fmt(data[hover]!.value) }}</span>
        <span class="au-donut__label">{{ hover === null ? centerLabel : data[hover]!.label }}</span>
      </div>
    </div>
    <ul class="au-donut__legend">
      <li v-for="(d, i) in data" :key="d.label" :data-active="hover === i || undefined" @pointerenter="hover = i" @pointerleave="hover = null">
        <span class="au-chart__swatch" :style="{ background: seriesColor(i) }" />
        <span class="au-donut__name">{{ d.label }}</span>
        <span class="au-donut__num">{{ fmt(d.value) }}</span>
        <span class="au-donut__pct">{{ pct(d.value) }}</span>
      </li>
    </ul>
  </div>
</template>

<style>
.au-donut { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
.au-donut__ring { position: relative; flex: none; }
.au-donut__ring svg { transform: rotate(-90deg); }
.au-donut__ring circle { transition: stroke-width var(--au-duration) var(--au-ease), opacity var(--au-duration) var(--au-ease); cursor: default; }
.au-donut__center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
.au-donut__value { font-size: var(--au-text-lg); font-weight: var(--au-weight-semibold); font-variant-numeric: tabular-nums; }
.au-donut__label { font-size: var(--au-text-xs); color: var(--au-text-secondary); max-width: 80%; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.au-donut__legend { flex: 1; min-width: 160px; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 2px; font-size: var(--au-text-sm); }
.au-donut__legend li { display: grid; grid-template-columns: 10px 1fr auto 52px; align-items: center; gap: 8px; height: 24px; padding: 0 6px; border-radius: var(--au-radius-sm); }
.au-donut__legend li[data-active] { background: var(--au-bg-hover); }
.au-donut__name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.au-donut__num { font-variant-numeric: tabular-nums; }
.au-donut__pct { text-align: right; color: var(--au-text-secondary); font-variant-numeric: tabular-nums; }
</style>
