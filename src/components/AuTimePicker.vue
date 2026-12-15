<script setup lang="ts">
import { computed, ref } from 'vue'
import { toUnit } from './util'
import { useColorValue } from './color'

/**
 * Selector de hora con esfera de reloj: primero la hora, luego los minutos (y segundos con
 * `use-seconds`). Formato de 24 h (por defecto) o AM/PM. Se puede arrastrar por la esfera
 * y usar las flechas del teclado. El `v-model` es `'HH:mm'` (o `'HH:mm:ss'`).
 */
const props = withDefaults(
  defineProps<{
    /** `24hr` o `ampm`. */
    format?: '24hr' | 'ampm'
    /** Pide también los segundos. */
    useSeconds?: boolean
    /** Hora mínima `'HH:mm'`. */
    min?: string
    /** Hora máxima `'HH:mm'`. */
    max?: string
    /** Horas permitidas: lista o función. */
    allowedHours?: number[] | ((h: number) => boolean)
    /** Minutos permitidos: lista o función (p. ej. `(m) => m % 15 === 0`). */
    allowedMinutes?: number[] | ((m: number) => boolean)
    /** Segundos permitidos. */
    allowedSeconds?: number[] | ((s: number) => boolean)
    /** Cambia el valor con la rueda del ratón. */
    scrollable?: boolean
    /** Texto pequeño de la cabecera. */
    title?: string
    /** Oculta la cabecera. */
    hideHeader?: boolean
    /** Color de la aguja y la selección. */
    color?: string
    width?: number | string
    border?: boolean
    disabled?: boolean
    readonly?: boolean
  }>(),
  { format: '24hr', title: 'Elegir hora', width: 290, border: true },
)
const model = defineModel<string | null>({ default: null })
/** Qué se está eligiendo: `hour`, `minute` o `second`. */
const viewMode = defineModel<'hour' | 'minute' | 'second'>('viewMode', { default: 'hour' })

const toCss = useColorValue()
const parsed = computed(() => {
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(model.value ?? '')
  return m ? { h: Number(m[1]), m: Number(m[2]), s: Number(m[3] ?? 0) } : null
})
const hour = computed(() => parsed.value?.h ?? null)
const minute = computed(() => parsed.value?.m ?? null)
const second = computed(() => parsed.value?.s ?? null)
const period = ref<'am' | 'pm'>((parsed.value?.h ?? 0) >= 12 ? 'pm' : 'am')
const ampm = computed(() => props.format === 'ampm')

const pad = (n: number | null) => (n == null ? '--' : String(n).padStart(2, '0'))
const toMinutes = (t?: string) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(t ?? '')
  return m ? Number(m[1]) * 60 + Number(m[2]) : null
}
const minM = computed(() => toMinutes(props.min))
const maxM = computed(() => toMinutes(props.max))

function check(list: number[] | ((n: number) => boolean) | undefined, n: number) {
  if (!list) return true
  return typeof list === 'function' ? list(n) : list.includes(n)
}
function isAllowed(kind: 'hour' | 'minute' | 'second', n: number) {
  if (kind === 'hour') {
    if (!check(props.allowedHours, n)) return false
    if (minM.value != null && n * 60 + 59 < minM.value) return false
    if (maxM.value != null && n * 60 > maxM.value) return false
    return true
  }
  if (kind === 'minute') {
    if (!check(props.allowedMinutes, n)) return false
    if (hour.value == null) return true
    const t = hour.value * 60 + n
    return (minM.value == null || t >= minM.value) && (maxM.value == null || t <= maxM.value)
  }
  return check(props.allowedSeconds, n)
}

function write(h: number | null, m: number | null, s: number | null) {
  const hh = h ?? 0
  const mm = m ?? 0
  model.value = props.useSeconds ? `${pad(hh)}:${pad(mm)}:${pad(s ?? 0)}` : `${pad(hh)}:${pad(mm)}`
}
function set(kind: 'hour' | 'minute' | 'second', n: number, advance = true) {
  if (props.disabled || props.readonly || !isAllowed(kind, n)) return
  if (kind === 'hour') {
    write(n, minute.value, second.value)
    period.value = n >= 12 ? 'pm' : 'am'
    if (advance) viewMode.value = 'minute'
  } else if (kind === 'minute') {
    write(hour.value, n, second.value)
    if (advance && props.useSeconds) viewMode.value = 'second'
  } else write(hour.value, minute.value, n)
}
function setPeriod(p: 'am' | 'pm') {
  period.value = p
  if (hour.value == null) return
  const h = hour.value % 12 + (p === 'pm' ? 12 : 0)
  write(h, minute.value, second.value)
}

/* --- esfera --- */
interface Tick { value: number; label: string; x: number; y: number; inner: boolean }
const ticks = computed<Tick[]>(() => {
  const out: Tick[] = []
  if (viewMode.value === 'hour') {
    if (ampm.value) {
      for (let i = 1; i <= 12; i++) {
        const value = (i % 12) + (period.value === 'pm' ? 12 : 0)
        out.push({ value, label: String(i), ...pos(i / 12, 1), inner: false })
      }
    } else {
      for (let i = 0; i < 24; i++) {
        const inner = i === 0 || i > 12
        out.push({ value: i, label: i === 0 ? '00' : String(i), ...pos((i % 12) / 12, inner ? 0.62 : 1), inner })
      }
    }
  } else {
    for (let i = 0; i < 60; i += 5) out.push({ value: i, label: pad(i), ...pos(i / 60, 1), inner: false })
  }
  return out
})
function pos(fraction: number, radius: number) {
  const a = fraction * 2 * Math.PI - Math.PI / 2
  return { x: 50 + Math.cos(a) * 40 * radius, y: 50 + Math.sin(a) * 40 * radius }
}
const current = computed(() => (viewMode.value === 'hour' ? hour.value : viewMode.value === 'minute' ? minute.value : second.value))
const hand = computed(() => {
  const v = current.value
  if (v == null) return null
  if (viewMode.value === 'hour') {
    const inner = !ampm.value && (v === 0 || v > 12)
    return { angle: ((v % 12) / 12) * 360, length: inner ? 0.62 : 1 }
  }
  return { angle: (v / 60) * 360, length: 1 }
})

const dial = ref<HTMLElement>()
let dragging = false
function valueAt(e: PointerEvent) {
  const rect = dial.value!.getBoundingClientRect()
  const x = e.clientX - rect.left - rect.width / 2
  const y = e.clientY - rect.top - rect.height / 2
  let angle = (Math.atan2(y, x) * 180) / Math.PI + 90
  if (angle < 0) angle += 360
  const dist = Math.hypot(x, y) / (rect.width / 2)
  if (viewMode.value === 'hour') {
    let h = Math.round(angle / 30) % 12
    if (ampm.value) return h + (period.value === 'pm' ? 12 : 0)
    const inner = dist < 0.62
    if (inner) h = h === 0 ? 0 : h + 12
    else if (h === 0) h = 12
    return h
  }
  return Math.round(angle / 6) % 60
}
function onPointerdown(e: PointerEvent) {
  if (props.disabled || props.readonly) return
  dragging = true
  dial.value?.setPointerCapture(e.pointerId)
  set(viewMode.value, valueAt(e), false)
}
function onPointermove(e: PointerEvent) {
  if (dragging) set(viewMode.value, valueAt(e), false)
}
function onPointerup(e: PointerEvent) {
  if (!dragging) return
  dragging = false
  set(viewMode.value, valueAt(e), true)
}
function onWheel(e: WheelEvent) {
  if (!props.scrollable) return
  e.preventDefault()
  step(e.deltaY > 0 ? 1 : -1)
}
function step(dir: 1 | -1) {
  const kind = viewMode.value
  const size = kind === 'hour' ? 24 : 60
  let v = current.value ?? 0
  for (let i = 0; i < size; i++) {
    v = (v + dir + size) % size
    if (isAllowed(kind, v)) return set(kind, v, false)
  }
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowUp' || e.key === 'ArrowRight') (e.preventDefault(), step(1))
  else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') (e.preventDefault(), step(-1))
  else if (e.key === 'Enter') {
    e.preventDefault()
    if (viewMode.value === 'hour') viewMode.value = 'minute'
    else if (viewMode.value === 'minute' && props.useSeconds) viewMode.value = 'second'
  }
}
const display = (h: number | null) => (h == null ? '--' : ampm.value ? String(h % 12 || 12) : pad(h))
</script>

<template>
  <div class="au-time-picker" :class="{ 'au-time-picker--border': border, 'au-time-picker--disabled': disabled }" :style="{ width: toUnit(width), '--_sel': toCss(color) }">
    <header v-if="!hideHeader" class="au-time-picker__header">
      <div class="au-time-picker__title"><slot name="title">{{ title }}</slot></div>
      <div class="au-time-picker__display">
        <button type="button" class="au-time-picker__part" :data-active="viewMode === 'hour' || undefined" @click="viewMode = 'hour'">{{ display(hour) }}</button>
        <span>:</span>
        <button type="button" class="au-time-picker__part" :data-active="viewMode === 'minute' || undefined" @click="viewMode = 'minute'">{{ pad(minute) }}</button>
        <template v-if="useSeconds">
          <span>:</span>
          <button type="button" class="au-time-picker__part" :data-active="viewMode === 'second' || undefined" @click="viewMode = 'second'">{{ pad(second) }}</button>
        </template>
        <div v-if="ampm" class="au-time-picker__period">
          <button type="button" :data-active="period === 'am' || undefined" @click="setPeriod('am')">AM</button>
          <button type="button" :data-active="period === 'pm' || undefined" @click="setPeriod('pm')">PM</button>
        </div>
      </div>
    </header>
    <div class="au-time-picker__body">
      <div
        ref="dial"
        class="au-time-picker__dial"
        role="slider"
        tabindex="0"
        :aria-label="viewMode === 'hour' ? 'Hora' : viewMode === 'minute' ? 'Minutos' : 'Segundos'"
        :aria-valuenow="current ?? undefined"
        :aria-valuemin="0"
        :aria-valuemax="viewMode === 'hour' ? 23 : 59"
        @pointerdown="onPointerdown"
        @pointermove="onPointermove"
        @pointerup="onPointerup"
        @wheel="onWheel"
        @keydown="onKeydown"
      >
        <div v-if="hand" class="au-time-picker__hand" :style="{ transform: `rotate(${hand.angle}deg)`, height: `${40 * hand.length}%` }" />
        <span class="au-time-picker__center" />
        <span
          v-for="t in ticks"
          :key="`${viewMode}-${t.value}`"
          class="au-time-picker__tick"
          :class="{ 'au-time-picker__tick--inner': t.inner, 'au-time-picker__tick--active': t.value === current, 'au-time-picker__tick--disabled': !isAllowed(viewMode, t.value) }"
          :style="{ left: `${t.x}%`, top: `${t.y}%` }"
        >
          {{ t.label }}
        </span>
      </div>
    </div>
    <footer v-if="$slots.actions" class="au-time-picker__actions"><slot name="actions" /></footer>
  </div>
</template>

<style>
.au-time-picker { display: flex; flex-direction: column; max-width: 100%; overflow: hidden; border-radius: var(--au-radius-lg); background: var(--au-bg-elevated); color: var(--au-text); user-select: none; }
.au-time-picker--border { border: 1px solid var(--au-border-strong); }
.au-time-picker--disabled { opacity: 0.6; pointer-events: none; }
.au-time-picker__header { padding: 14px 16px 10px; border-bottom: 1px solid var(--au-border); }
.au-time-picker__title { color: var(--au-text-secondary); font-size: var(--au-text-xs); text-transform: uppercase; letter-spacing: 0.06em; }
.au-time-picker__display { display: flex; align-items: center; gap: 2px; margin-top: 4px; font-size: 32px; font-weight: var(--au-weight-semibold); font-variant-numeric: tabular-nums; }
.au-time-picker__part { padding: 0 6px; border: 0; border-radius: var(--au-radius-md); background: var(--au-bg-sunken); color: var(--au-text-secondary); font: inherit; cursor: pointer; }
.au-time-picker__part[data-active] { background: color-mix(in srgb, var(--_sel, var(--au-accent)) 16%, transparent); color: var(--_sel, var(--au-text-link)); }
.au-time-picker__period { display: flex; flex-direction: column; gap: 2px; margin-left: 8px; }
.au-time-picker__period button { padding: 1px 8px; border: 1px solid var(--au-border-control); border-radius: var(--au-radius-sm); background: none; font-size: var(--au-text-xs); cursor: pointer; }
.au-time-picker__period button[data-active] { border-color: var(--_sel, var(--au-accent)); background: color-mix(in srgb, var(--_sel, var(--au-accent)) 16%, transparent); color: var(--_sel, var(--au-text-link)); }
.au-time-picker__body { padding: 16px; }
.au-time-picker__dial { position: relative; width: 100%; aspect-ratio: 1; border-radius: 50%; background: var(--au-bg-sunken); touch-action: none; cursor: pointer; outline: none; }
.au-time-picker__dial:focus-visible { box-shadow: 0 0 0 2px var(--au-focus); }
.au-time-picker__hand { position: absolute; left: calc(50% - 1px); bottom: 50%; width: 2px; background: var(--_sel, var(--au-accent)); transform-origin: bottom center; transition: transform var(--au-duration-medium) var(--au-ease), height var(--au-duration-medium) var(--au-ease); }
.au-time-picker__center { position: absolute; left: 50%; top: 50%; width: 6px; height: 6px; margin: -3px 0 0 -3px; border-radius: 50%; background: var(--_sel, var(--au-accent)); }
.au-time-picker__tick { position: absolute; display: grid; place-items: center; width: 32px; height: 32px; margin: -16px 0 0 -16px; border-radius: 50%; font-variant-numeric: tabular-nums; pointer-events: none; }
.au-time-picker__tick--inner { width: 26px; height: 26px; margin: -13px 0 0 -13px; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.au-time-picker__tick--active { background: var(--_sel, var(--au-accent)); color: var(--au-on-accent); }
.au-time-picker__tick--disabled { color: var(--au-text-disabled); }
.au-time-picker__actions { display: flex; justify-content: flex-end; gap: 6px; padding: 0 12px 12px; }
</style>
