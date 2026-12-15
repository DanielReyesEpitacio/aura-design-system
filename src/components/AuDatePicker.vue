<script setup lang="ts">
import { useLocale } from './locale'
import { computed, nextTick, ref, watch } from 'vue'
import AuIcon from './AuIcon.vue'
import {
  addMonths,
  formatDate,
  isSameDay,
  isSameMonth,
  monthNames,
  monthWeeks,
  toDate,
  weekNumber,
  weekdayNames,
  type DateLike,
} from './date'
import { elevationShadow, roundedValue, toUnit, type AuRounded } from './util'
import { useColorValue } from './color'

/**
 * Calendario para elegir una fecha, varias (`multiple`) o un intervalo (`multiple="range"`).
 * Tiene tres vistas: días del mes, meses del año y años; se cambia pulsando la cabecera.
 * El `v-model` es un `Date` (o `null`), o un `Date[]` con `multiple`.
 */
export interface DatePickerProps {
  /** Varias fechas (`true`), un intervalo (`'range'`) o un máximo de fechas (número). */
  multiple?: boolean | 'range' | number
  /** Fecha mínima elegible. */
  min?: DateLike
  /** Fecha máxima elegible. */
  max?: DateLike
  /** Fechas elegibles: lista o función. */
  allowedDates?: DateLike[] | ((date: Date) => boolean)
  /** Primer día de la semana: 0 = domingo, 1 = lunes (por defecto). */
  firstDayOfWeek?: number
  /** Muestra (en gris) los días del mes anterior y siguiente. */
  showAdjacentMonths?: boolean
  /** Columna con el número de semana. */
  showWeek?: boolean
  /** Oculta la fila de iniciales de los días. */
  hideWeekdays?: boolean
  /** Texto pequeño de la cabecera. */
  title?: string
  /** Texto grande de la cabecera. Por defecto, la fecha elegida. */
  header?: string
  /** Oculta la cabecera (título y fecha). */
  hideHeader?: boolean
  /** Color de la selección. */
  color?: string
  /** Fondo. */
  bgColor?: string
  width?: number | string
  border?: boolean
  rounded?: AuRounded
  elevation?: number | string
  /** Idioma para nombres de meses y días. Por defecto `es`. */
  locale?: string
  disabled?: boolean
  readonly?: boolean
}
const props = withDefaults(defineProps<DatePickerProps>(), {
  multiple: false,
  firstDayOfWeek: 1,
  showAdjacentMonths: true,
  width: 320,
  border: true,
})
const model = defineModel<Date | Date[] | null>({ default: null })
// Idioma: la prop `locale` o, si no, el de la app / AuLocaleProvider.
const localeCtx = useLocale()
const lang = computed(() => props.locale ?? localeCtx.current.value)
/** Mes visible (0–11). */
const month = defineModel<number>('month')
/** Año visible. */
const year = defineModel<number>('year')
/** Vista actual: días (`month`), meses (`months`) o años (`year`). */
const viewMode = defineModel<'month' | 'months' | 'year'>('viewMode', { default: 'month' })

const toCss = useColorValue()
const selected = computed<Date[]>(() => (Array.isArray(model.value) ? model.value : model.value ? [model.value] : []).map((d) => toDate(d)!).filter(Boolean))
const today = toDate(new Date())!
const initial = selected.value[0] ?? today
if (month.value == null) month.value = initial.getMonth()
if (year.value == null) year.value = initial.getFullYear()
const visible = computed(() => new Date(year.value ?? initial.getFullYear(), month.value ?? initial.getMonth(), 1))
watch(model, () => {
  const d = selected.value[selected.value.length - 1]
  if (d && !isSameMonth(d, visible.value)) {
    month.value = d.getMonth()
    year.value = d.getFullYear()
  }
})

const minDate = computed(() => toDate(props.min))
const maxDate = computed(() => toDate(props.max))
function isAllowed(d: Date) {
  if (minDate.value && d < minDate.value) return false
  if (maxDate.value && d > maxDate.value) return false
  if (!props.allowedDates) return true
  if (typeof props.allowedDates === 'function') return props.allowedDates(d)
  return props.allowedDates.some((a) => isSameDay(toDate(a), d))
}

const weeks = computed(() => monthWeeks(visible.value, props.firstDayOfWeek, true))
const weekdays = computed(() => weekdayNames(lang.value, props.firstDayOfWeek))
const months = computed(() => monthNames(lang.value, 'short'))
const years = computed(() => {
  const center = visible.value.getFullYear()
  const from = minDate.value?.getFullYear() ?? center - 100
  const to = maxDate.value?.getFullYear() ?? center + 50
  return Array.from({ length: to - from + 1 }, (_, i) => from + i)
})

const isRange = computed(() => props.multiple === 'range')
const rangeEnds = computed(() => {
  if (!isRange.value || !selected.value.length) return null
  const [a, b] = [...selected.value].sort((x, y) => x.getTime() - y.getTime())
  return { start: a!, end: b ?? a! }
})
const inRange = (d: Date) => !!rangeEnds.value && d > rangeEnds.value.start && d < rangeEnds.value.end
const isSelected = (d: Date) => selected.value.some((s) => isSameDay(s, d))

function pick(d: Date) {
  if (props.disabled || props.readonly || !isAllowed(d)) return
  if (!props.multiple) return void (model.value = d)
  if (isRange.value) {
    const cur = selected.value
    if (cur.length !== 1) return void (model.value = [d])
    const [a] = cur
    if (isSameDay(a, d)) return void (model.value = [d])
    return void (model.value = a! < d ? [a!, d] : [d, a!])
  }
  if (isSelected(d)) return void (model.value = selected.value.filter((s) => !isSameDay(s, d)))
  const limit = typeof props.multiple === 'number' ? props.multiple : Infinity
  if (selected.value.length >= limit) return
  model.value = [...selected.value, d]
}

function shift(n: number) {
  if (viewMode.value === 'year') return
  const next = viewMode.value === 'months' ? new Date(visible.value.getFullYear() + n, visible.value.getMonth(), 1) : addMonths(visible.value, n)
  month.value = next.getMonth()
  year.value = next.getFullYear()
}
function chooseMonth(m: number) {
  month.value = m
  viewMode.value = 'month'
}
function chooseYear(y: number) {
  year.value = y
  viewMode.value = 'months'
}
// Al abrir la vista de años, centra el año visible sin mover la página.
const yearsEl = ref<HTMLElement>()
watch(viewMode, (mode) => {
  if (mode !== 'year') return
  nextTick(() => {
    const box = yearsEl.value
    const cell = box?.querySelector<HTMLElement>('.au-date-picker__cell--selected')
    if (box && cell) box.scrollTop = cell.offsetTop - box.clientHeight / 2 + cell.offsetHeight / 2
  })
})
function toggleView() {
  viewMode.value = viewMode.value === 'month' ? 'year' : 'month'
}

const headerText = computed(() => {
  if (props.header) return props.header
  if (!selected.value.length) return 'Sin fecha'
  if (isRange.value && rangeEnds.value) {
    const f = (d: Date) => formatDate(d, lang.value, { day: 'numeric', month: 'short' })
    return selected.value.length > 1 ? `${f(rangeEnds.value.start)} – ${f(rangeEnds.value.end)}` : f(rangeEnds.value.start)
  }
  if (selected.value.length > 1) return `${selected.value.length} fechas`
  return formatDate(selected.value[0]!, lang.value, { weekday: 'short', day: 'numeric', month: 'short' })
})
const controlText = computed(() => formatDate(visible.value, lang.value, { month: 'long', year: 'numeric' }))

/* --- teclado en la rejilla de días --- */
function onDayKeydown(e: KeyboardEvent, d: Date) {
  const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }
  if (!(e.key in moves)) return
  e.preventDefault()
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate() + moves[e.key]!)
  if (!isSameMonth(target, visible.value)) {
    month.value = target.getMonth()
    year.value = target.getFullYear()
  }
  requestAnimationFrame(() => {
    const root = (e.target as HTMLElement).closest('.au-date-picker')
    root?.querySelector<HTMLElement>(`[data-date="${target.getTime()}"]`)?.focus()
  })
}
const tabbable = computed(() => selected.value.find((d) => isSameMonth(d, visible.value)) ?? (isSameMonth(today, visible.value) ? today : visible.value))
</script>

<template>
  <div
    class="au-date-picker"
    :class="{ 'au-date-picker--border': border, 'au-date-picker--disabled': disabled }"
    :style="{ width: toUnit(width), '--_sel': toCss(color), background: toCss(bgColor), borderRadius: roundedValue(rounded), boxShadow: elevationShadow(elevation) }"
  >
    <header v-if="!hideHeader" class="au-date-picker__header">
      <div class="au-date-picker__title"><slot name="title">{{ title ?? localeCtx.t('datePicker.title') }}</slot></div>
      <div class="au-date-picker__header-text"><slot name="header" :header="headerText">{{ headerText }}</slot></div>
    </header>

    <div class="au-date-picker__controls">
      <button type="button" class="au-date-picker__view" :aria-label="viewMode === 'month' ? 'Elegir año' : 'Volver a los días'" @click="toggleView">
        {{ viewMode === 'months' ? visible.getFullYear() : controlText }}
        <AuIcon name="chevron-down" :size="14" :style="{ transform: viewMode !== 'month' ? 'rotate(180deg)' : undefined }" />
      </button>
      <div v-if="viewMode !== 'year'" class="au-date-picker__arrows">
        <button type="button" class="au-date-picker__arrow" aria-label="Anterior" @click="shift(-1)"><AuIcon name="chevron-left" /></button>
        <button type="button" class="au-date-picker__arrow" aria-label="Siguiente" @click="shift(1)"><AuIcon name="chevron-right" /></button>
      </div>
    </div>

    <div v-if="viewMode === 'month'" class="au-date-picker__month" :class="{ 'au-date-picker__month--week': showWeek }" role="grid" :aria-label="controlText">
      <template v-if="!hideWeekdays">
        <span v-if="showWeek" class="au-date-picker__weekday" />
        <span v-for="w in weekdays" :key="w" class="au-date-picker__weekday" role="columnheader">{{ w }}</span>
      </template>
      <template v-for="week in weeks" :key="week[0]!.getTime()">
        <span v-if="showWeek" class="au-date-picker__week">{{ weekNumber(week[0]!) }}</span>
        <template v-for="d in week" :key="d.getTime()">
          <span v-if="!isSameMonth(d, visible) && !showAdjacentMonths" class="au-date-picker__day au-date-picker__day--empty" />
          <button
            v-else
            type="button"
            class="au-date-picker__day"
            role="gridcell"
            :data-date="d.getTime()"
            :tabindex="isSameDay(d, tabbable) ? 0 : -1"
            :disabled="!isAllowed(d) || disabled"
            :aria-selected="isSelected(d)"
            :aria-current="isSameDay(d, today) ? 'date' : undefined"
            :class="{
              'au-date-picker__day--adjacent': !isSameMonth(d, visible),
              'au-date-picker__day--selected': isSelected(d),
              'au-date-picker__day--today': isSameDay(d, today),
              'au-date-picker__day--in-range': inRange(d),
              'au-date-picker__day--range-start': rangeEnds && isSameDay(d, rangeEnds.start) && selected.length > 1,
              'au-date-picker__day--range-end': rangeEnds && isSameDay(d, rangeEnds.end) && selected.length > 1,
            }"
            @click="pick(d)"
            @keydown="onDayKeydown($event, d)"
          >
            <slot name="day" :date="d" :is-selected="isSelected(d)">{{ d.getDate() }}</slot>
          </button>
        </template>
      </template>
    </div>

    <div v-else-if="viewMode === 'months'" class="au-date-picker__months">
      <button
        v-for="(name, m) in months"
        :key="m"
        type="button"
        class="au-date-picker__cell"
        :class="{ 'au-date-picker__cell--selected': m === visible.getMonth() }"
        @click="chooseMonth(m)"
      >
        {{ name }}
      </button>
    </div>

    <div v-else ref="yearsEl" class="au-date-picker__years">
      <button
        v-for="y in years"
        :key="y"
        type="button"
        class="au-date-picker__cell"
        :class="{ 'au-date-picker__cell--selected': y === visible.getFullYear() }"
        @click="chooseYear(y)"
      >
        {{ y }}
      </button>
    </div>

    <footer v-if="$slots.actions" class="au-date-picker__actions"><slot name="actions" /></footer>
  </div>
</template>

<style>
.au-date-picker {
  display: flex;
  flex-direction: column;
  max-width: 100%;
  overflow: hidden;
  border-radius: var(--au-radius-lg);
  background: var(--au-bg-elevated);
  color: var(--au-text);
  user-select: none;
}
.au-date-picker--border { border: 1px solid var(--au-border-strong); }
.au-date-picker--disabled { opacity: 0.6; pointer-events: none; }
.au-date-picker__header { padding: 14px 16px 10px; border-bottom: 1px solid var(--au-border); }
.au-date-picker__title { color: var(--au-text-secondary); font-size: var(--au-text-xs); text-transform: uppercase; letter-spacing: 0.06em; }
.au-date-picker__header-text { margin-top: 2px; font-size: var(--au-text-xl); font-weight: var(--au-weight-semibold); text-transform: capitalize; }
.au-date-picker__controls { display: flex; align-items: center; justify-content: space-between; padding: 8px 8px 4px 12px; }
.au-date-picker__view { display: inline-flex; align-items: center; gap: 4px; height: 28px; padding: 0 6px; border: 0; border-radius: var(--au-radius-md); background: none; font-weight: var(--au-weight-semibold); text-transform: capitalize; cursor: pointer; }
.au-date-picker__view:hover { background: var(--au-bg-hover); }
.au-date-picker__arrows { display: flex; }
.au-date-picker__arrow { display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: var(--au-radius-md); background: none; color: var(--au-icon); cursor: pointer; }
.au-date-picker__arrow:hover { background: var(--au-bg-hover); }
.au-date-picker__month { display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px 0; padding: 4px 8px 10px; }
.au-date-picker__month--week { grid-template-columns: 28px repeat(7, 1fr); }
.au-date-picker__weekday,
.au-date-picker__week { display: grid; place-items: center; height: 28px; color: var(--au-text-secondary); font-size: var(--au-text-xs); text-transform: uppercase; }
.au-date-picker__week { font-variant-numeric: tabular-nums; }
.au-date-picker__day {
  position: relative;
  display: grid;
  place-items: center;
  height: 34px;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  isolation: isolate;
}
.au-date-picker__day::before { content: ''; position: absolute; inset: 2px; z-index: -1; margin: auto; width: 30px; border-radius: var(--au-radius-full); transition: background-color var(--au-duration-instant) var(--au-ease); }
.au-date-picker__day:hover::before { background: var(--au-bg-hover); }
.au-date-picker__day:focus-visible { outline: none; }
.au-date-picker__day:focus-visible::before { box-shadow: 0 0 0 2px var(--au-focus); }
.au-date-picker__day--adjacent { color: var(--au-text-disabled); }
.au-date-picker__day--today::before { box-shadow: inset 0 0 0 1px var(--au-border-control-hover); }
.au-date-picker__day--selected { color: var(--au-on-accent); font-weight: var(--au-weight-semibold); }
.au-date-picker__day--selected::before,
.au-date-picker__day--selected:hover::before { background: var(--_sel, var(--au-accent)); }
.au-date-picker__day--in-range { background: color-mix(in srgb, var(--_sel, var(--au-accent)) 14%, transparent); }
.au-date-picker__day--range-start { background: linear-gradient(90deg, transparent 50%, color-mix(in srgb, var(--_sel, var(--au-accent)) 14%, transparent) 50%); }
.au-date-picker__day--range-end { background: linear-gradient(90deg, color-mix(in srgb, var(--_sel, var(--au-accent)) 14%, transparent) 50%, transparent 50%); }
.au-date-picker__day:disabled { color: var(--au-text-disabled); cursor: default; text-decoration: line-through; }
.au-date-picker__day:disabled::before { background: none; }
.au-date-picker__day--empty { height: 34px; }
.au-date-picker__months { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 8px 12px 14px; }
.au-date-picker__years { position: relative; display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; max-height: 252px; overflow: auto; padding: 8px 12px 14px; }
.au-date-picker__cell { height: 34px; border: 0; border-radius: var(--au-radius-full); background: none; color: inherit; text-transform: capitalize; cursor: pointer; }
.au-date-picker__cell:hover { background: var(--au-bg-hover); }
.au-date-picker__cell--selected,
.au-date-picker__cell--selected:hover { background: var(--_sel, var(--au-accent)); color: var(--au-on-accent); font-weight: var(--au-weight-semibold); }
.au-date-picker__actions { display: flex; justify-content: flex-end; gap: 6px; padding: 8px 12px 12px; }
</style>
