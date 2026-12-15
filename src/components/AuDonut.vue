<script setup lang="ts">
import { computed, ref } from 'vue'
import { seriesColor } from './charts'
import { useColorValue, type AuColor } from './color'
import { getPropertyFromItem } from './util'

/** Una porción. `color` es opcional (por defecto, la paleta de gráficos). */
export interface PieItem {
  label?: string
  title?: string
  value: number
  color?: AuColor
  [key: string]: unknown
}

/**
 * Gráfico de proporciones: anillo (por defecto) o tarta con `inner-cut="0"`.
 *
 * - `inner-cut`: hueco en % del radio (0 = tarta). Sin él, manda `thickness` (grosor en px).
 * - `gap` separa las porciones (px) y `rounded` redondea sus esquinas (px).
 * - `hover-scale`: cuánto crece la porción bajo el ratón (px).
 * - `legend`: `right` (por defecto), `bottom`, `left`, `top` o `false`. Pulsar una entrada
 *   oculta o muestra su porción (`toggleable`); `v-model:hidden` da los índices ocultos.
 * - `item-title`, `item-value`, `item-color` leen objetos con otras claves.
 *
 * Slots: `title`, `center` ({ total, item }), `legend-item` ({ item, index, color, percent, hidden, toggle }).
 *
 * @example
 * <AuDonut :data="[{ label: 'Pro', value: 120 }, { label: 'Free', value: 380 }]" center-label="Clientes" />
 * <AuDonut :data="ventas" inner-cut="0" legend="bottom" :gap="2" :rounded="4" />
 */
const props = withDefaults(
  defineProps<{
    data?: PieItem[] | Record<string, any>[]
    /** Alias de `data`. */
    items?: PieItem[] | Record<string, any>[]
    itemTitle?: string | ((item: any) => string)
    itemValue?: string | ((item: any) => number)
    itemColor?: string | ((item: any) => AuColor | undefined)
    size?: number
    thickness?: number
    innerCut?: number | string
    gap?: number
    rounded?: number
    hoverScale?: number
    legend?: boolean | 'right' | 'bottom' | 'left' | 'top'
    toggleable?: boolean
    title?: string
    centerLabel?: string
    hideCenter?: boolean
    /** Colores propios en orden (sustituyen a la paleta de gráficos). */
    palette?: AuColor[]
    animation?: boolean
    format?: (v: number) => string
  }>(),
  { size: 140, thickness: 18, gap: 2, rounded: 0, hoverScale: 4, legend: 'right', toggleable: true, centerLabel: 'Total', animation: true },
)
const hidden = defineModel<number[]>('hidden', { default: () => [] })
defineSlots<{
  title?(): unknown
  center?(p: { total: number; item: { title: string; value: number } | null }): unknown
  'legend-item'?(p: { item: unknown; title: string; value: number; index: number; color: string; percent: string; hidden: boolean; toggle: () => void }): unknown
}>()

const toCss = useColorValue()
const rows = computed(() =>
  (props.items ?? props.data ?? []).map((raw, i) => {
    const title = String(getPropertyFromItem(raw, props.itemTitle ?? ((r: any) => r.label ?? r.title), '') ?? '')
    const value = Number(getPropertyFromItem(raw, props.itemValue ?? 'value', 0)) || 0
    const custom = getPropertyFromItem(raw, props.itemColor ?? 'color', undefined) as AuColor | undefined
    const color = toCss(custom) ?? toCss(props.palette?.[i % (props.palette.length || 1)]) ?? seriesColor(i)
    return { raw, title, value: Math.max(0, value), color, index: i }
  }),
)
const isHidden = (i: number) => hidden.value.includes(i)
function toggle(i: number) {
  if (!props.toggleable) return
  hidden.value = isHidden(i) ? hidden.value.filter((x) => x !== i) : [...hidden.value, i]
}
const visible = computed(() => rows.value.filter((r) => !isHidden(r.index)))
const total = computed(() => visible.value.reduce((a, d) => a + d.value, 0))

const pad = computed(() => props.hoverScale + 1)
const c = computed(() => props.size / 2 + pad.value)
const ro = computed(() => props.size / 2)
const ri = computed(() => {
  if (props.innerCut != null && props.innerCut !== '') return (ro.value * Math.min(95, Math.max(0, Number(props.innerCut)))) / 100
  return Math.max(0, ro.value - props.thickness)
})

const pt = (r: number, a: number) => `${(c.value + r * Math.cos(a)).toFixed(3)} ${(c.value + r * Math.sin(a)).toFixed(3)}`
/** Porción de anillo entre a0 y a1 (radianes), encogida `rr` px para redondearla con el trazo. */
function slicePath(a0: number, a1: number, outer: number, inner: number, rr: number) {
  const o = outer - rr
  const i = inner > 0 ? inner + rr : 0
  if (a1 - a0 >= Math.PI * 2 - 1e-6) {
    // círculo entero: dos medias vueltas (y el hueco con evenodd)
    const ring = `M ${pt(o, 0)} A ${o} ${o} 0 1 1 ${pt(o, Math.PI)} A ${o} ${o} 0 1 1 ${pt(o, 0)} Z`
    return i > 0 ? `${ring} M ${pt(i, 0)} A ${i} ${i} 0 1 0 ${pt(i, Math.PI)} A ${i} ${i} 0 1 0 ${pt(i, 0)} Z` : ring
  }
  const oa = rr / Math.max(o, 1)
  const ia = i > 0 ? rr / Math.max(i, 1) : 0
  const s0 = a0 + oa, s1 = a1 - oa
  if (s1 <= s0) return ''
  const large = s1 - s0 > Math.PI ? 1 : 0
  let d = `M ${pt(o, s0)} A ${o} ${o} 0 ${large} 1 ${pt(o, s1)}`
  if (i > 0) {
    const t0 = a0 + ia, t1 = a1 - ia
    if (t1 <= t0) d += ` L ${pt(i, (a0 + a1) / 2)}`
    else d += ` L ${pt(i, t1)} A ${i} ${i} 0 ${t1 - t0 > Math.PI ? 1 : 0} 0 ${pt(i, t0)}`
  } else d += ` L ${c.value} ${c.value}`
  return `${d} Z`
}

const hover = ref<number | null>(null)
const slices = computed(() => {
  const list = visible.value.filter((r) => r.value > 0)
  const sum = total.value || 1
  const single = list.length === 1
  let acc = -Math.PI / 2
  return list.map((r) => {
    const sweep = (r.value / sum) * Math.PI * 2
    const half = single ? 0 : props.gap / 2 / ro.value
    const a0 = acc + half
    const a1 = acc + sweep - half
    acc += sweep
    const rr = Math.min(props.rounded, (ro.value - ri.value) / 2 - 0.5, ri.value > 0 ? Infinity : ro.value / 4)
    const grow = hover.value === r.index ? props.hoverScale : 0
    return { ...r, rr: Math.max(0, rr), d: slicePath(a0, a1, ro.value + grow, ri.value, Math.max(0, rr)) }
  })
})

const fmt = (v: number) => (props.format ? props.format(v) : v.toLocaleString('es'))
const pct = (v: number) => `${((v / (total.value || 1)) * 100).toFixed(1)}%`
const hovered = computed(() => (hover.value == null ? null : rows.value[hover.value] ?? null))
const legendPos = computed(() => (props.legend === true ? 'right' : props.legend))
const box = computed(() => props.size + pad.value * 2)
</script>

<template>
  <div class="au-donut" :class="legendPos && `au-donut--legend-${legendPos}`">
    <div v-if="title || $slots.title" class="au-donut__title"><slot name="title">{{ title }}</slot></div>
    <div class="au-donut__main">
      <div class="au-donut__ring" :style="{ width: `${box}px`, height: `${box}px` }">
        <svg
          :key="animation ? rows.map((d) => d.value).join() : undefined"
          class="au-donut__svg"
          :class="{ 'au-donut__svg--animate': animation }"
          :width="box"
          :height="box"
          :viewBox="`0 0 ${box} ${box}`"
          role="img"
          :aria-label="visible.map((d) => `${d.title} ${pct(d.value)}`).join(', ')"
        >
          <path
            v-for="s in slices"
            :key="s.index"
            :d="s.d"
            :fill="s.color"
            :stroke="s.rr > 0 ? s.color : 'none'"
            :stroke-width="s.rr * 2"
            stroke-linejoin="round"
            fill-rule="evenodd"
            :opacity="hover === null || hover === s.index ? 1 : 0.4"
            @pointerenter="hover = s.index"
            @pointerleave="hover = null"
          />
        </svg>
        <div v-if="!hideCenter && ri > 24" class="au-donut__center">
          <slot name="center" :total="total" :item="hovered && { title: hovered.title, value: hovered.value }">
            <span class="au-donut__value">{{ hovered ? fmt(hovered.value) : fmt(total) }}</span>
            <span class="au-donut__label">{{ hovered ? hovered.title : centerLabel }}</span>
          </slot>
        </div>
      </div>
      <ul v-if="legendPos" class="au-donut__legend">
        <li
          v-for="d in rows"
          :key="d.index"
          :data-active="hover === d.index || undefined"
          :data-hidden="isHidden(d.index) || undefined"
          @pointerenter="!isHidden(d.index) && (hover = d.index)"
          @pointerleave="hover = null"
        >
          <slot name="legend-item" :item="d.raw" :title="d.title" :value="d.value" :index="d.index" :color="d.color" :percent="pct(d.value)" :hidden="isHidden(d.index)" :toggle="() => toggle(d.index)">
            <component
              :is="toggleable ? 'button' : 'span'"
              :type="toggleable ? 'button' : undefined"
              class="au-donut__entry"
              :aria-pressed="toggleable ? !isHidden(d.index) : undefined"
              @click="toggle(d.index)"
            >
              <span class="au-chart__swatch" :style="{ background: d.color }" />
              <span class="au-donut__name">{{ d.title }}</span>
              <span class="au-donut__num">{{ fmt(d.value) }}</span>
              <span class="au-donut__pct">{{ isHidden(d.index) ? '—' : pct(d.value) }}</span>
            </component>
          </slot>
        </li>
      </ul>
    </div>
  </div>
</template>

<style>
.au-donut { display: flex; flex-direction: column; gap: 10px; }
.au-donut__title { font-weight: var(--au-weight-semibold); }
.au-donut__main { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; }
.au-donut--legend-left .au-donut__main { flex-direction: row-reverse; justify-content: flex-end; }
.au-donut--legend-bottom .au-donut__main { flex-direction: column; align-items: center; }
.au-donut--legend-top .au-donut__main { flex-direction: column-reverse; align-items: center; }
.au-donut--legend-bottom .au-donut__legend, .au-donut--legend-top .au-donut__legend { width: 100%; flex-direction: row; flex-wrap: wrap; justify-content: center; }
.au-donut--legend-bottom .au-donut__entry, .au-donut--legend-top .au-donut__entry { grid-template-columns: 10px auto auto; }
.au-donut--legend-bottom .au-donut__num, .au-donut--legend-top .au-donut__num { display: none; }

.au-donut__ring { position: relative; flex: none; }
.au-donut__ring path { transition: d var(--au-duration) var(--au-ease), opacity var(--au-duration) var(--au-ease); cursor: default; }
.au-donut__svg--animate { animation: au-donut-in 600ms var(--au-ease-out, ease-out) both; }
@keyframes au-donut-in { from { opacity: 0; transform: rotate(-60deg) scale(0.85); } }
@media (prefers-reduced-motion: reduce) { .au-donut__svg--animate { animation: none; } }
.au-donut__center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
.au-donut__value { font-size: var(--au-text-lg); font-weight: var(--au-weight-semibold); font-variant-numeric: tabular-nums; }
.au-donut__label { font-size: var(--au-text-xs); color: var(--au-text-secondary); max-width: 60%; text-align: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.au-donut__legend { flex: 1; min-width: 160px; margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 2px; font-size: var(--au-text-sm); }
.au-donut__entry {
  display: grid;
  grid-template-columns: 10px 1fr auto 52px;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 24px;
  padding: 0 6px;
  border: 0;
  border-radius: var(--au-radius-sm);
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
}
button.au-donut__entry { cursor: pointer; }
.au-donut__legend li[data-active] .au-donut__entry { background: var(--au-bg-hover); }
.au-donut__legend li[data-hidden] .au-donut__entry { opacity: 0.45; }
.au-donut__legend li[data-hidden] .au-donut__name { text-decoration: line-through; }
.au-donut__name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.au-donut__num { font-variant-numeric: tabular-nums; }
.au-donut__pct { text-align: right; color: var(--au-text-secondary); font-variant-numeric: tabular-nums; }
</style>
