<script setup lang="ts">
import { computed, ref, useSlots } from 'vue'
import AuChartFrame from './AuChartFrame.vue'
import { niceScale, seriesColor, useWidth, compact, type Series } from './charts'

/** Gráfico de líneas (evolución en el tiempo). Un solo eje Y. */
const props = withDefaults(
  defineProps<{ labels: string[]; series: Series[]; height?: number; area?: boolean; format?: (v: number) => string; zero?: boolean }>(),
  { height: 220, zero: true },
)
const wrap = ref<HTMLElement>()
const width = useWidth(wrap)
const pad = { t: 8, r: 8, b: 22, l: 40 }

const scale = computed(() => {
  const all = props.series.flatMap((s) => s.data)
  return niceScale(props.zero ? Math.min(0, ...all) : Math.min(...all), Math.max(...all))
})
const iw = computed(() => Math.max(0, width.value - pad.l - pad.r))
const ih = computed(() => props.height - pad.t - pad.b)
const x = (i: number) => pad.l + (props.labels.length < 2 ? iw.value / 2 : (i / (props.labels.length - 1)) * iw.value)
const y = (v: number) => pad.t + ih.value - ((v - scale.value.lo) / (scale.value.hi - scale.value.lo)) * ih.value

const paths = computed(() =>
  props.series.map((s) => {
    const d = s.data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('')
    const a = `${d}L${x(s.data.length - 1)},${y(scale.value.lo)}L${x(0)},${y(scale.value.lo)}Z`
    return { d, a }
  }),
)
const xTicks = computed(() => {
  const n = props.labels.length
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw.value / 70))))
  return props.labels.map((l, i) => ({ l, i })).filter(({ i }) => i % every === 0)
})

const hover = ref<number | null>(null)
function onMove(e: PointerEvent) {
  const rect = (e.currentTarget as SVGElement).getBoundingClientRect()
  const px = e.clientX - rect.left - pad.l
  const n = props.labels.length
  hover.value = Math.max(0, Math.min(n - 1, Math.round((px / iw.value) * (n - 1))))
}
/** Cambia cuando cambian los datos: vuelve a montar el SVG y repite la animación de dibujo. */
const dataKey = computed(() => JSON.stringify([props.labels, props.series.map((s) => s.data)]))
const fmt = (v: number) => (props.format ? props.format(v) : v.toLocaleString('es'))
const slots = useSlots()
/** Slots del marco que se reenvían: title, legend, legend-item, actions, table. */
const frameSlots = computed(() => (['title', 'legend', 'legend-item', 'actions', 'table'] as const).filter((n) => slots[n]))
</script>

<template>
  <AuChartFrame :labels="labels" :series="series" :format="format">
    <template v-for="name in frameSlots" :key="name" #[name]="p"><slot :name="name" v-bind="p ?? {}" /></template>
    <div ref="wrap" class="au-line" :style="{ height: `${height}px` }">
      <svg v-if="width" :key="dataKey" :width="width" :height="height" role="img" :aria-label="series.map((s) => s.name).join(', ')" @pointermove="onMove" @pointerleave="hover = null">
        <g>
          <template v-for="t in scale.ticks" :key="t">
            <line class="au-chart__grid" :x1="pad.l" :x2="width - pad.r" :y1="y(t)" :y2="y(t)" />
            <text class="au-chart__axis-text" :x="pad.l - 8" :y="y(t) + 4" text-anchor="end">{{ format ? format(t) : compact(t) }}</text>
          </template>
          <text v-for="t in xTicks" :key="t.i" class="au-chart__axis-text" :x="x(t.i)" :y="height - 6" text-anchor="middle">{{ t.l }}</text>
        </g>
        <g v-for="(p, i) in paths" :key="series[i]!.name">
          <path v-if="area" class="au-line__area" :d="p.a" :fill="seriesColor(i)" fill-opacity="0.1" />
          <path class="au-line__stroke" pathLength="1" :d="p.d" fill="none" :stroke="seriesColor(i)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" />
        </g>
        <g v-if="hover !== null">
          <line class="au-chart__crosshair" :x1="x(hover)" :x2="x(hover)" :y1="pad.t" :y2="pad.t + ih" />
          <circle
            v-for="(s, i) in series" :key="s.name"
            :cx="x(hover)" :cy="y(s.data[hover] ?? 0)" r="4"
            :fill="seriesColor(i)" stroke="var(--au-bg-canvas)" stroke-width="2"
          />
        </g>
      </svg>
      <div
        v-if="hover !== null"
        class="au-chart__tip"
        :style="{ left: `${Math.min(x(hover) + 12, width - 160)}px`, top: '8px' }"
      >
        <slot name="tooltip" :label="labels[hover]" :index="hover" :values="series.map((s, i) => ({ name: s.name, value: s.data[hover!] ?? 0, color: seriesColor(i) }))">
        <div class="au-chart__tip-title">{{ labels[hover] }}</div>
        <div v-for="(s, i) in series" :key="s.name" class="au-chart__tip-row">
          <span class="au-chart__swatch" :style="{ background: seriesColor(i) }" />{{ s.name }}<strong>{{ fmt(s.data[hover] ?? 0) }}</strong>
        </div>
        </slot>
      </div>
    </div>
  </AuChartFrame>
</template>

<style>
.au-line { position: relative; width: 100%; }
</style>
