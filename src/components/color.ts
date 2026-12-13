import { computed, type ComputedRef } from 'vue'
import { readableOn } from '../theme'

/** Colores con nombre del tema (como en Vuetify). `primary` es el acento del tema. */
export const colorNames = ['primary', 'success', 'info', 'warning', 'error', 'neutral'] as const
export type AuColorName = (typeof colorNames)[number]
/** Un color con nombre o cualquier color CSS (`#7c5cff`, `rebeccapurple`, `var(--mi-color)`). */
export type AuColor = AuColorName | (string & {})

/** Estilo visual, independiente del color (como `variant` en Vuetify). */
export type AuVariant = 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'plain'

export function isColorName(c: string): c is AuColorName {
  return (colorNames as readonly string[]).includes(c)
}

/**
 * Convierte la prop `color` en clase y variables CSS (`--au-c`, `--au-c-on`, `--au-c-subtle`…)
 * que cada componente usa según su `variant`.
 */
export function useColor(color: () => AuColor | undefined, fallback: AuColorName = 'neutral'): ComputedRef<{ class: string[]; style?: Record<string, string> }> {
  return computed(() => {
    const c = color() || fallback
    if (isColorName(c)) return { class: ['au-color', `au-color--${c}`] }
    return { class: ['au-color', 'au-color--custom'], style: { '--au-c': c, '--au-c-on': readableOn(c) } }
  })
}
