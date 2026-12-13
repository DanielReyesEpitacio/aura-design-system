import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

export interface Series { name: string; data: number[] }

/** Color categórico por posición fija (nunca se recicla por rango). */
export const seriesColor = (i: number) => `var(--au-chart-${(i % 6) + 1})`

/** Ancho reactivo de un elemento (para SVG responsivo). */
export function useWidth(el: Ref<HTMLElement | undefined>) {
  const width = ref(0)
  let ro: ResizeObserver | undefined
  onMounted(() => {
    ro = new ResizeObserver(([e]) => (width.value = e!.contentRect.width))
    if (el.value) ro.observe(el.value)
  })
  onBeforeUnmount(() => ro?.disconnect())
  return width
}

/** Escala "bonita" para el eje Y: 4–6 divisiones con pasos 1/2/2.5/5 × 10ⁿ. */
export function niceScale(min: number, max: number, count = 5) {
  if (min === max) max = min + 1
  const span = max - min
  const raw = span / count
  const mag = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const ticks: number[] = []
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(+v.toFixed(10))
  return { lo, hi, ticks }
}

export const compact = (v: number) =>
  new Intl.NumberFormat('es', { notation: 'compact', maximumFractionDigits: 1 }).format(v)
