<script setup lang="ts">
import { computed, ref, useSlots } from 'vue'
import AuChartFrame from './AuChartFrame.vue'
import { niceScale, seriesColor, useWidth, compact, type Series } from './charts'

/** Barras verticales (comparar magnitudes entre categorías). Agrupadas o apiladas. */
const props = withDefaults(
  defineProps<{ labels: string[]; series: Series[]; height?: number; stacked?: boolean; format?: (v: number) => string }>(),
  { height: 220 },
)
const wrap = ref<HTMLElement>()
const width = useWidth(wrap)
const pad = { t: 8, r: 8, b: 22, l: 40 }
const GAP = 2

const totals = computed(() => props.labels.map((_, i) => props.series.reduce((a, s) => a + (s.data[i] ?? 0), 0)))
const scale = computed(() =>
  niceScale(0, props.stacked ? Math.max(...totals.value) : Math.max(...props.series.flatMap((s) => s.data))),
)
const iw = computed(() => Math.max(0, width.value - pad.l - pad.r))
const ih = computed(() => props.height - pad.t - pad.b)
const band = computed(() => iw.value / props.labels.length)
const y = (v: number) => pad.t + ih.value - (v / scale.value.hi) * ih.value

/** Barra con esquinas superiores de 4px y base recta sobre el eje. */
function bar(x: number, top: number, w: number, h: number, rounded: boolean) {
  const r = rounded ? Math.min(4, w / 2, h) : 0
  const b = top + h
  return `M${x},${b}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${b}Z`
}

/** Cambia cuando cambian los datos: vuelve a montar el SVG y repite la animación de crecimiento. */
const dataKey = computed(() => JSON.stringify([props.labels, props.series.map((s) => s.data), props.stacked]))
const rects = computed(() => {
  const out: { d: string; i: number; s: number }[] = []
  const inner = band.value * 0.64
  props.labels.forEach((_, i) => {
    const x0 = pad.l + i * band.value + (band.value - inner) / 2
    if (props.stacked) {
      let acc = 0
      props.series.forEach((s, si) => {
        const v = s.data[i] ?? 0
        const top = y(acc + v)
        const h = Math.max(0, y(acc) - top - (si > 0 ? GAP : 0))
        out.push({ d: bar(x0, top, inner, h, si === props.series.length - 1), i, s: si })
        acc += v
      })
    } else {
      const n = props.series.length
      const w = (inner - GAP * (n - 1)) / n
      props.series.forEach((s, si) => {
        const v = s.data[i] ?? 0
        out.push({ d: bar(x0 + si * (w + GAP), y(v), w, y(0) - y(v), true), i, s: si })
      })
    }
  })
  return out
})

const hover = ref<number | null>(null)
const fmt = (v: number) => (props.format ? props.format(v) : v.toLocaleString('es'))
const slots = useSlots()
/** Slots del marco que se reenvían: title, legend, legend-item, actions, table. */
const frameSlots = computed(() => (['title', 'legend', 'legend-item', 'actions', 'table'] as const).filter((n) => slots[n]))
</script>

<template>
  <AuChartFrame :labels="labels" :series="series" :format="format">
    <template v-for="name in frameSlots" :key="name" #[name]="p"><slot :name="name" v-bind="p ?? {}" /></template>
    <div ref="wrap" class="au-bars" :style="{ height: `${height}px` }">
      <svg v-if="width" :key="dataKey" :width="width" :height="height" role="img" :aria-label="series.map((s) => s.name).join(', ')" @pointerleave="hover = null">
        <template v-for="t in scale.ticks" :key="t">
          <line class="au-chart__grid" :x1="pad.l" :x2="width - pad.r" :y1="y(t)" :y2="y(t)" />
          <text class="au-chart__axis-text" :x="pad.l - 8" :y="y(t) + 4" text-anchor="end">{{ format ? format(t) : compact(t) }}</text>
        </template>
        <rect
          v-for="(_, i) in labels" :key="`h${i}`"
          :x="pad.l + i * band" :y="pad.t" :width="band" :height="ih"
          :fill="hover === i ? 'var(--au-bg-hover)' : 'transparent'" opacity="0.6"
          @pointerenter="hover = i"
        />
        <path v-for="(r, k) in rects" :key="k" class="au-bar" :style="{ '--i': r.i }" :d="r.d" :fill="seriesColor(r.s)" :opacity="hover === null || hover === r.i ? 1 : 0.45" pointer-events="none" />
        <text v-for="(l, i) in labels" :key="`x${i}`" class="au-chart__axis-text" :x="pad.l + i * band + band / 2" :y="height - 6" text-anchor="middle">{{ l }}</text>
      </svg>
      <div v-if="hover !== null" class="au-chart__tip" :style="{ left: `${Math.min(pad.l + hover * band + band, width - 160)}px`, top: '8px' }">
        <slot name="tooltip" :label="labels[hover]" :index="hover" :values="series.map((s, i) => ({ name: s.name, value: s.data[hover!] ?? 0, color: seriesColor(i) }))">
        <div class="au-chart__tip-title">{{ labels[hover] }}</div>
        <div v-for="(s, i) in series" :key="s.name" class="au-chart__tip-row">
          <span class="au-chart__swatch" :style="{ background: seriesColor(i) }" />{{ s.name }}<strong>{{ fmt(s.data[hover] ?? 0) }}</strong>
        </div>
        <div v-if="stacked && series.length > 1" class="au-chart__tip-row"><span>Total</span><strong>{{ fmt(totals[hover] ?? 0) }}</strong></div>
        </slot>
      </div>
    </div>
  </AuChartFrame>
</template>

<style>
.au-bars { position: relative; width: 100%; }
</style>
