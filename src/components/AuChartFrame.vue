<script setup lang="ts">
import { ref } from 'vue'
import { seriesColor } from './charts'
import AuIcon from './AuIcon.vue'

/**
 * Marco común de los gráficos: leyenda (≥2 series), conmutador gráfico/tabla
 * y la tabla accesible con los mismos datos.
 */
const props = withDefaults(defineProps<{
  labels: (string | number)[]
  series: { name: string; data: number[] }[]
  format?: (v: number) => string
  legend?: boolean
  colorOffset?: number
}>(), { legend: undefined })
const asTable = ref(false)
const fmt = (v: number) => (props.format ? props.format(v) : v.toLocaleString('es'))
</script>

<template>
  <div class="au-chart">
    <div class="au-chart__top">
      <slot name="title" />
      <slot name="legend" :series="series" :color="(i: number) => seriesColor(i + (colorOffset ?? 0))">
        <ul v-if="legend ?? series.length > 1" class="au-chart__legend">
          <li v-for="(s, i) in series" :key="s.name">
            <slot name="legend-item" :series="s" :index="i" :color="seriesColor(i + (colorOffset ?? 0))">
              <span class="au-chart__swatch" :style="{ background: seriesColor(i + (colorOffset ?? 0)) }" />{{ s.name }}
            </slot>
          </li>
        </ul>
      </slot>
      <slot name="actions" :as-table="asTable" />
      <button type="button" class="au-chart__toggle" :aria-pressed="asTable" :title="asTable ? 'Ver gráfico' : 'Ver como tabla'" @click="asTable = !asTable">
        <AuIcon :name="asTable ? 'chart' : 'grid'" :size="14" />
      </button>
    </div>
    <slot v-if="asTable" name="table" :labels="labels" :series="series" :format="fmt">
    <div class="au-chart__table-wrap">
      <table class="au-chart__table">
        <thead><tr><th /><th v-for="s in series" :key="s.name">{{ s.name }}</th></tr></thead>
        <tbody>
          <tr v-for="(l, i) in labels" :key="l">
            <th>{{ l }}</th>
            <td v-for="s in series" :key="s.name">{{ fmt(s.data[i] ?? 0) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    </slot>
    <slot v-else />
  </div>
</template>

<style>
.au-chart { position: relative; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.au-chart__top { display: flex; align-items: center; gap: 12px; min-height: 22px; }
.au-chart__legend { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 0; padding: 0; list-style: none; flex: 1; font-size: var(--au-text-sm); color: var(--au-text-secondary); }
.au-chart__legend li { display: inline-flex; align-items: center; gap: 6px; }
.au-chart__swatch { width: 10px; height: 10px; border-radius: 3px; }
.au-chart__toggle { margin-left: auto; display: grid; place-items: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: var(--au-radius-sm); background: none; color: var(--au-icon); cursor: pointer; }
.au-chart__toggle:hover, .au-chart__toggle[aria-pressed='true'] { background: var(--au-bg-hover); }
.au-chart__table-wrap { max-height: 260px; overflow: auto; }
.au-chart__table { width: 100%; border-collapse: collapse; font-size: var(--au-text-sm); font-variant-numeric: tabular-nums; }
.au-chart__table th, .au-chart__table td { padding: 4px 8px; border-bottom: 1px solid var(--au-border); text-align: right; }
.au-chart__table th:first-child { text-align: left; }
.au-chart__table thead th { color: var(--au-text-secondary); font-weight: var(--au-weight-medium); }

/* piezas compartidas por los SVG */
.au-chart svg { display: block; overflow: visible; }
.au-chart__grid { stroke: var(--au-chart-grid); stroke-width: 1; }
.au-chart__axis-text { fill: var(--au-text-secondary); font-size: 11px; font-variant-numeric: tabular-nums; }
.au-chart__crosshair { stroke: var(--au-border-control-hover); stroke-width: 1; stroke-dasharray: 3 3; }
.au-chart__tip {
  position: absolute;
  z-index: 2;
  min-width: 140px;
  padding: 8px 10px;
  border-radius: var(--au-radius-md);
  background: var(--au-bg-elevated);
  box-shadow: var(--au-shadow-popup);
  font-size: var(--au-text-sm);
  pointer-events: none;
  white-space: nowrap;
}
.au-chart__tip-title { margin-bottom: 4px; color: var(--au-text-secondary); }
.au-chart__tip-row { display: flex; align-items: center; gap: 6px; }
.au-chart__tip-row strong { margin-left: auto; padding-left: 16px; font-variant-numeric: tabular-nums; font-weight: var(--au-weight-semibold); }
</style>
