/* Utilidades internas compartidas por los componentes. */
import { computed, type CSSProperties } from 'vue'

/** `12` → `'12px'`; `'50%'` se queda igual; `undefined`/`null`/`''` → `undefined`. */
export function toUnit(value: number | string | null | undefined, unit = 'px'): string | undefined {
  if (value == null || value === '') return undefined
  const n = Number(value)
  return Number.isFinite(n) ? `${n}${unit}` : String(value)
}

/** Props de tamaño que aceptan muchos contenedores. Números en px o cualquier medida CSS. */
export interface DimensionProps {
  width?: number | string
  height?: number | string
  minWidth?: number | string
  minHeight?: number | string
  maxWidth?: number | string
  maxHeight?: number | string
}

/** Estilos en línea a partir de {@link DimensionProps}. */
export function useDimensions(props: DimensionProps) {
  return computed<CSSProperties>(() => ({
    width: toUnit(props.width),
    height: toUnit(props.height),
    minWidth: toUnit(props.minWidth),
    minHeight: toUnit(props.minHeight),
    maxWidth: toUnit(props.maxWidth),
    maxHeight: toUnit(props.maxHeight),
  }))
}

/** Radios con nombre de Aura, o `true` (el del componente) / `false` / `0` (sin radio). */
export type AuRounded = boolean | 0 | '0' | 'sm' | 'md' | 'lg' | 'xl' | 'full' | (string & {})

/**
 * Convierte la prop `rounded` en un `border-radius`. Sin valor, `true` o `false` dejan el radio
 * del componente (Vue convierte en `false` una prop booleana que no se pasa); `0` lo quita.
 */
export function roundedValue(rounded: AuRounded | undefined): string | undefined {
  if (rounded == null || typeof rounded === 'boolean') return undefined
  if (rounded === 0 || rounded === '0') return '0'
  if (['sm', 'md', 'lg', 'xl', 'full'].includes(rounded)) return `var(--au-radius-${rounded})`
  return toUnit(rounded)
}

/** Elevación 0–5 → sombra. */
export function elevationShadow(elevation: number | string | undefined): string | undefined {
  const n = Number(elevation)
  if (elevation == null || !Number.isFinite(n)) return undefined
  if (n <= 0) return 'none'
  const level = Math.min(5, Math.round(n))
  const y = [0, 1, 2, 4, 8, 16][level]!
  const blur = [0, 3, 6, 12, 24, 40][level]!
  return `0 ${y}px ${blur}px rgb(0 0 0 / ${0.08 + level * 0.025}), 0 ${Math.max(1, y / 4)}px ${Math.max(2, blur / 4)}px rgb(0 0 0 / 0.06)`
}

/** Lee una propiedad de un objeto por ruta (`'user.name'`) o con una función. */
export function getPropertyFromItem(item: unknown, key: string | ((item: any) => unknown) | undefined, fallback?: unknown): unknown {
  if (key == null) return item === undefined ? fallback : item
  if (typeof key === 'function') return key(item)
  if (item == null || typeof item !== 'object') return fallback
  let value: any = item
  for (const part of key.split('.')) {
    if (value == null) return fallback
    value = value[part]
  }
  return value === undefined ? fallback : value
}

/** Restringe un número a [min, max]. */
export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v))
