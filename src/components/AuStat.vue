<script setup lang="ts">
import { computed } from 'vue'
import AuIcon from './AuIcon.vue'
import AuSparkline from './AuSparkline.vue'
import type { IconName } from './icons'

/**
 * Indicador clave (KPI): valor principal, variación respecto al periodo anterior
 * y mini tendencia. `inverse` cuando bajar es bueno (errores, latencia, coste).
 */
const props = defineProps<{
  label?: string
  value?: string
  delta?: number
  deltaLabel?: string
  inverse?: boolean
  icon?: IconName
  trend?: number[]
  hint?: string
}>()
const good = computed(() => (props.delta ?? 0) === 0 ? null : (props.delta! > 0) !== !!props.inverse)
</script>

<template>
  <div class="au-stat">
    <div class="au-stat__head">
      <slot name="prepend"><AuIcon v-if="icon" :name="icon" class="au-stat__icon" /></slot>
      <span class="au-stat__label"><slot name="title">{{ label }}</slot></span>
      <slot name="actions" />
    </div>
    <div class="au-stat__row">
      <span class="au-stat__value"><slot name="value" :value="value">{{ value }}</slot></span>
      <slot name="append" :good="good"><AuSparkline v-if="trend" :data="trend" :color="good === false ? 'var(--au-error)' : 'var(--au-chart-1)'" /></slot>
    </div>
    <div v-if="delta != null || hint || $slots.details" class="au-stat__foot">
      <slot name="delta" :delta="delta" :good="good">
        <span v-if="delta != null" class="au-stat__delta" :data-good="good === null ? undefined : good">
          <AuIcon :name="delta >= 0 ? 'trend-up' : 'trend-down'" :size="14" />
          {{ delta > 0 ? '+' : '' }}{{ delta.toLocaleString('es', { maximumFractionDigits: 1 }) }}%
        </span>
      </slot>
      <span class="au-stat__hint"><slot name="details">{{ deltaLabel ?? hint }}</slot></span>
    </div>
  </div>
</template>

<style>
.au-stat { display: flex; flex-direction: column; gap: 6px; min-width: 0; padding: 14px 16px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); background: var(--au-bg-canvas); }
.au-stat__head { display: flex; align-items: center; gap: 6px; color: var(--au-text-secondary); }
.au-stat__icon { color: var(--au-icon); }
.au-stat__label { flex: 1; }
.au-stat__row { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; }
.au-stat__value { font-size: 24px; font-weight: var(--au-weight-semibold); letter-spacing: -0.01em; line-height: 1.15; font-variant-numeric: tabular-nums; }
.au-stat__foot { display: flex; align-items: center; gap: 6px; font-size: var(--au-text-sm); }
.au-stat__delta { display: inline-flex; align-items: center; gap: 2px; font-weight: var(--au-weight-medium); color: var(--au-text-secondary); font-variant-numeric: tabular-nums; }
.au-stat__delta[data-good='true'] { color: var(--au-success); }
.au-stat__delta[data-good='false'] { color: var(--au-error); }
.au-stat__hint { color: var(--au-text-secondary); }
</style>
