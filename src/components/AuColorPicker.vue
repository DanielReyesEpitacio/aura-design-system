<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue'
import AuIcon from './AuIcon.vue'
import { clamp, elevationShadow, roundedValue, toUnit, type AuRounded } from './util'

/**
 * Selector de color: lienzo de saturación/brillo, barras de tono y opacidad, campos
 * en HEX/RGB/HSL, muestras y cuentagotas (si el navegador lo admite).
 *
 * El `v-model` conserva el formato que le pases: un texto `#rrggbb` / `#rrggbbaa`,
 * o un objeto `{ r, g, b, a }`, `{ h, s, l, a }` o `{ h, s, v, a }`.
 */
export interface RGBA { r: number; g: number; b: number; a?: number }
export interface HSLA { h: number; s: number; l: number; a?: number }
export interface HSVA { h: number; s: number; v: number; a?: number }
export type ColorValue = string | RGBA | HSLA | HSVA | null

const props = withDefaults(
  defineProps<{
    /** Campos visibles: `hex`, `hexa`, `rgb`, `rgba`, `hsl`, `hsla`. */
    mode?: 'hex' | 'hexa' | 'rgb' | 'rgba' | 'hsl' | 'hsla'
    /** Modos entre los que se puede alternar. */
    modes?: ('hex' | 'hexa' | 'rgb' | 'rgba' | 'hsl' | 'hsla')[]
    hideCanvas?: boolean
    hideSliders?: boolean
    hideInputs?: boolean
    /** Oculta el cuentagotas. */
    hideEyeDropper?: boolean
    /** Muestra la paleta de muestras. */
    showSwatches?: boolean
    /** Muestras: filas de colores. */
    swatches?: string[][]
    /** Alto máximo de las muestras. */
    swatchesMaxHeight?: number | string
    /** Alto del lienzo. */
    canvasHeight?: number | string
    /** Tamaño del punto del lienzo. */
    dotSize?: number | string
    width?: number | string
    border?: boolean
    rounded?: AuRounded
    elevation?: number | string
    disabled?: boolean
  }>(),
  {
    mode: 'hex',
    modes: () => ['hex', 'hexa', 'rgb', 'rgba', 'hsl', 'hsla'],
    canvasHeight: 150,
    dotSize: 12,
    width: 300,
    swatchesMaxHeight: 150,
    border: true,
    swatches: () => [
      ['#f44336', '#e91e63', '#9c27b0', '#673ab7', '#3f51b5'],
      ['#2196f3', '#03a9f4', '#00bcd4', '#009688', '#4caf50'],
      ['#8bc34a', '#cddc39', '#ffeb3b', '#ffc107', '#ff9800'],
      ['#ff5722', '#795548', '#607d8b', '#9e9e9e', '#000000'],
    ],
  },
)
const model = defineModel<ColorValue>({ default: null })
const currentMode = defineModel<'hex' | 'hexa' | 'rgb' | 'rgba' | 'hsl' | 'hsla'>('mode')
if (!currentMode.value) currentMode.value = props.mode

/* --- conversiones --- */
function hsvToRgb({ h, s, v, a = 1 }: HSVA): Required<RGBA> {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
  }
  return { r: f(5), g: f(3), b: f(1), a }
}
function rgbToHsv({ r, g, b, a = 1 }: RGBA): Required<HSVA> {
  const [R, G, B] = [r / 255, g / 255, b / 255]
  const max = Math.max(R, G, B)
  const d = max - Math.min(R, G, B)
  let h = 0
  if (d) h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4
  return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max, a }
}
function hsvToHsl({ h, s, v, a = 1 }: HSVA): Required<HSLA> {
  const l = v * (1 - s / 2)
  return { h, s: l === 0 || l === 1 ? 0 : (v - l) / Math.min(l, 1 - l), l, a }
}
function hslToHsv({ h, s, l, a = 1 }: HSLA): Required<HSVA> {
  const v = l + s * Math.min(l, 1 - l)
  return { h, s: v ? 2 * (1 - l / v) : 0, v, a }
}
const hex2 = (n: number) => Math.round(n).toString(16).padStart(2, '0')
function rgbToHex({ r, g, b, a = 1 }: RGBA, alpha: boolean) {
  return `#${hex2(r)}${hex2(g)}${hex2(b)}${alpha ? hex2(a * 255) : ''}`
}
function hexToRgb(hex: string): Required<RGBA> | null {
  let h = hex.trim().replace(/^#/, '')
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('')
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return null
  const n = (i: number) => parseInt(h.slice(i, i + 2), 16)
  return { r: n(0), g: n(2), b: n(4), a: h.length === 8 ? n(6) / 255 : 1 }
}
function parse(value: ColorValue): Required<HSVA> | null {
  if (value == null) return null
  if (typeof value === 'string') {
    const rgb = hexToRgb(value)
    return rgb ? rgbToHsv(rgb) : null
  }
  if ('r' in value) return rgbToHsv(value)
  if ('l' in value) return hslToHsv(value)
  return { a: 1, ...value }
}

/* --- estado interno en HSV (no pierde el tono al llegar a gris) --- */
const hsva = shallowRef<Required<HSVA>>(parse(model.value) ?? { h: 0, s: 1, v: 1, a: 1 })
let lastEmitted: ColorValue = model.value
watch(model, (val) => {
  if (val === lastEmitted) return
  const p = parse(val)
  if (p) hsva.value = p
})
const rgba = computed(() => hsvToRgb(hsva.value))
const hsla = computed(() => hsvToHsl(hsva.value))
const hasAlpha = computed(() => currentMode.value!.endsWith('a'))

function emit(next: Required<HSVA>) {
  if (props.disabled) return
  hsva.value = next
  const src = model.value
  const rgb = hsvToRgb(next)
  let out: ColorValue
  if (src && typeof src === 'object') {
    if ('r' in src) out = { r: rgb.r, g: rgb.g, b: rgb.b, a: next.a }
    else if ('l' in src) {
      const hsl = hsvToHsl(next)
      out = { h: Math.round(hsl.h), s: +hsl.s.toFixed(3), l: +hsl.l.toFixed(3), a: next.a }
    } else out = { h: Math.round(next.h), s: +next.s.toFixed(3), v: +next.v.toFixed(3), a: next.a }
  } else out = rgbToHex(rgb, next.a < 1 || currentMode.value === 'hexa')
  lastEmitted = out
  model.value = out
}

/* --- lienzo --- */
const canvas = ref<HTMLElement>()
function canvasAt(e: PointerEvent) {
  const r = canvas.value!.getBoundingClientRect()
  emit({ ...hsva.value, s: clamp((e.clientX - r.left) / r.width), v: 1 - clamp((e.clientY - r.top) / r.height) })
}
function onCanvasDown(e: PointerEvent) {
  if (props.disabled) return
  canvas.value?.setPointerCapture(e.pointerId)
  canvasAt(e)
}
function onCanvasKey(e: KeyboardEvent) {
  const d = e.shiftKey ? 0.1 : 0.01
  const moves: Record<string, [number, number]> = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, d], ArrowDown: [0, -d] }
  const m = moves[e.key]
  if (!m) return
  e.preventDefault()
  emit({ ...hsva.value, s: clamp(hsva.value.s + m[0]), v: clamp(hsva.value.v + m[1]) })
}

/* --- campos --- */
const hexText = computed(() => rgbToHex(rgba.value, currentMode.value === 'hexa'))
function onHex(e: Event) {
  const rgb = hexToRgb((e.target as HTMLInputElement).value)
  if (rgb) emit(rgbToHsv(rgb))
}
function onRgb(key: 'r' | 'g' | 'b' | 'a', e: Event) {
  const n = Number((e.target as HTMLInputElement).value)
  if (Number.isNaN(n)) return
  const next = { ...rgba.value, [key]: key === 'a' ? clamp(n) : clamp(n, 0, 255) }
  emit(rgbToHsv(next))
}
function onHsl(key: 'h' | 's' | 'l' | 'a', e: Event) {
  const n = Number((e.target as HTMLInputElement).value)
  if (Number.isNaN(n)) return
  const cur = { ...hsla.value }
  if (key === 'h') cur.h = clamp(n, 0, 360)
  else if (key === 'a') cur.a = clamp(n)
  else cur[key] = clamp(n / 100)
  emit(hslToHsv(cur))
}
function cycleMode() {
  const list = props.modes
  currentMode.value = list[(list.indexOf(currentMode.value!) + 1) % list.length]
}

/* --- cuentagotas --- */
const canEyeDrop = typeof window !== 'undefined' && 'EyeDropper' in window
async function eyeDrop() {
  try {
    const Ctor = (window as unknown as { EyeDropper: new () => { open(): Promise<{ sRGBHex: string }> } }).EyeDropper
    const { sRGBHex } = await new Ctor().open()
    const rgb = hexToRgb(sRGBHex)
    if (rgb) emit({ ...rgbToHsv(rgb), a: hsva.value.a })
  } catch {
    /* cancelado */
  }
}
const pick = (hex: string) => {
  const rgb = hexToRgb(hex)
  if (rgb) emit(rgbToHsv(rgb))
}
const solid = computed(() => rgbToHex(rgba.value, false))
</script>

<template>
  <div
    class="au-color-picker"
    :class="{ 'au-color-picker--border': border, 'au-color-picker--disabled': disabled }"
    :style="{ width: toUnit(width), borderRadius: roundedValue(rounded), boxShadow: elevationShadow(elevation) }"
  >
    <div
      v-if="!hideCanvas"
      ref="canvas"
      class="au-color-picker__canvas"
      :style="{ height: toUnit(canvasHeight), background: `hsl(${hsva.h} 100% 50%)` }"
      tabindex="0"
      role="slider"
      aria-label="Saturación y brillo"
      :aria-valuetext="`Saturación ${Math.round(hsva.s * 100)} %, brillo ${Math.round(hsva.v * 100)} %`"
      @pointerdown="onCanvasDown"
      @pointermove="(e) => e.buttons && canvasAt(e)"
      @keydown="onCanvasKey"
    >
      <span
        class="au-color-picker__dot"
        :style="{ left: `${hsva.s * 100}%`, top: `${(1 - hsva.v) * 100}%`, width: toUnit(dotSize), height: toUnit(dotSize), background: solid }"
      />
    </div>

    <div class="au-color-picker__body">
      <div v-if="!hideSliders" class="au-color-picker__controls">
        <button v-if="canEyeDrop && !hideEyeDropper" type="button" class="au-color-picker__eye" aria-label="Cuentagotas" @click="eyeDrop">
          <AuIcon name="edit" />
        </button>
        <span class="au-color-picker__preview" :style="{ '--_c': `rgb(${rgba.r} ${rgba.g} ${rgba.b} / ${hsva.a})` }" />
        <div class="au-color-picker__sliders">
          <input
            class="au-color-picker__hue"
            type="range"
            min="0"
            max="360"
            step="1"
            aria-label="Tono"
            :value="hsva.h"
            :disabled="disabled"
            @input="emit({ ...hsva, h: Number(($event.target as HTMLInputElement).value) })"
          />
          <input
            v-if="hasAlpha"
            class="au-color-picker__alpha"
            type="range"
            min="0"
            max="1"
            step="0.01"
            aria-label="Opacidad"
            :value="hsva.a"
            :disabled="disabled"
            :style="{ '--_c': solid }"
            @input="emit({ ...hsva, a: Number(($event.target as HTMLInputElement).value) })"
          />
        </div>
      </div>

      <div v-if="!hideInputs" class="au-color-picker__inputs">
        <template v-if="currentMode === 'hex' || currentMode === 'hexa'">
          <label class="au-color-picker__input au-color-picker__input--wide"><input :value="hexText" spellcheck="false" @change="onHex" /><span>HEX</span></label>
        </template>
        <template v-else-if="currentMode === 'rgb' || currentMode === 'rgba'">
          <label v-for="k in (['r', 'g', 'b'] as const)" :key="k" class="au-color-picker__input"><input type="number" min="0" max="255" :value="rgba[k]" @change="onRgb(k, $event)" /><span>{{ k.toUpperCase() }}</span></label>
          <label v-if="hasAlpha" class="au-color-picker__input"><input type="number" min="0" max="1" step="0.01" :value="+hsva.a.toFixed(2)" @change="onRgb('a', $event)" /><span>A</span></label>
        </template>
        <template v-else>
          <label class="au-color-picker__input"><input type="number" min="0" max="360" :value="Math.round(hsla.h)" @change="onHsl('h', $event)" /><span>H</span></label>
          <label class="au-color-picker__input"><input type="number" min="0" max="100" :value="Math.round(hsla.s * 100)" @change="onHsl('s', $event)" /><span>S</span></label>
          <label class="au-color-picker__input"><input type="number" min="0" max="100" :value="Math.round(hsla.l * 100)" @change="onHsl('l', $event)" /><span>L</span></label>
          <label v-if="hasAlpha" class="au-color-picker__input"><input type="number" min="0" max="1" step="0.01" :value="+hsva.a.toFixed(2)" @change="onHsl('a', $event)" /><span>A</span></label>
        </template>
        <button v-if="modes.length > 1" type="button" class="au-color-picker__mode" aria-label="Cambiar formato" @click="cycleMode">
          <AuIcon name="sort" :size="14" />
        </button>
      </div>

      <div v-if="showSwatches" class="au-color-picker__swatches" :style="{ maxHeight: toUnit(swatchesMaxHeight) }">
        <div v-for="(row, i) in swatches" :key="i" class="au-color-picker__swatch-row">
          <button
            v-for="c in row"
            :key="c"
            type="button"
            class="au-color-picker__swatch"
            :style="{ background: c }"
            :aria-label="c"
            :data-active="c.toLowerCase() === solid.toLowerCase() || undefined"
            @click="pick(c)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.au-color-picker { display: flex; flex-direction: column; max-width: 100%; overflow: hidden; border-radius: var(--au-radius-lg); background: var(--au-bg-elevated); color: var(--au-text); }
.au-color-picker--border { border: 1px solid var(--au-border-strong); }
.au-color-picker--disabled { opacity: 0.6; pointer-events: none; }
.au-color-picker__canvas {
  position: relative;
  background-image: linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent) !important;
  cursor: crosshair;
  touch-action: none;
  outline: none;
}
.au-color-picker__canvas:focus-visible { box-shadow: inset 0 0 0 2px var(--au-focus); }
.au-color-picker__dot { position: absolute; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.3), 0 1px 3px rgb(0 0 0 / 0.3); transform: translate(-50%, -50%); pointer-events: none; }
.au-color-picker__body { display: flex; flex-direction: column; gap: 12px; padding: 12px; }
.au-color-picker__controls { display: flex; align-items: center; gap: 10px; }
.au-color-picker__eye { display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: var(--au-radius-md); background: none; color: var(--au-icon); cursor: pointer; }
.au-color-picker__eye:hover { background: var(--au-bg-hover); }
.au-color-picker__preview {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: linear-gradient(var(--_c), var(--_c)), repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 8px 8px;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.12);
}
.au-color-picker__sliders { flex: 1; display: flex; flex-direction: column; gap: 10px; }
.au-color-picker__hue,
.au-color-picker__alpha { -webkit-appearance: none; appearance: none; width: 100%; height: 10px; margin: 0; border-radius: var(--au-radius-full); cursor: pointer; }
.au-color-picker__hue { background: linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00); }
.au-color-picker__alpha { background: linear-gradient(to right, transparent, var(--_c)), repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 8px 8px; }
.au-color-picker__hue::-webkit-slider-thumb,
.au-color-picker__alpha::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border: 2px solid #fff; border-radius: 50%; background: transparent; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.3); }
.au-color-picker__hue::-moz-range-thumb,
.au-color-picker__alpha::-moz-range-thumb { width: 10px; height: 10px; border: 2px solid #fff; border-radius: 50%; background: transparent; box-shadow: 0 0 0 1px rgb(0 0 0 / 0.3); }
.au-color-picker__inputs { display: flex; align-items: flex-start; gap: 6px; }
.au-color-picker__input { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; color: var(--au-text-secondary); font-size: var(--au-text-xs); }
.au-color-picker__input--wide { flex: 3; }
.au-color-picker__input input { width: 100%; height: var(--au-control-sm); padding: 0 4px; border: 1px solid var(--au-border-control); border-radius: var(--au-radius-md); background: var(--au-bg-input); color: var(--au-text); font-family: var(--au-font-mono); font-size: var(--au-text-sm); text-align: center; -moz-appearance: textfield; }
.au-color-picker__input input::-webkit-inner-spin-button { -webkit-appearance: none; }
.au-color-picker__input input:focus { outline: none; border-color: var(--au-focus); box-shadow: 0 0 0 1px var(--au-focus); }
.au-color-picker__mode { display: grid; place-items: center; flex: none; width: 24px; height: 24px; padding: 0; border: 0; border-radius: var(--au-radius-md); background: none; color: var(--au-icon); cursor: pointer; }
.au-color-picker__mode:hover { background: var(--au-bg-hover); }
.au-color-picker__swatches { display: flex; flex-direction: column; gap: 4px; overflow: auto; }
.au-color-picker__swatch-row { display: flex; gap: 4px; }
.au-color-picker__swatch { flex: 1; height: 22px; padding: 0; border: 0; border-radius: var(--au-radius-sm); box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.1); cursor: pointer; }
.au-color-picker__swatch[data-active] { box-shadow: 0 0 0 2px var(--au-bg-elevated), 0 0 0 4px var(--au-focus); }
</style>
