import { computed, type ComputedRef } from 'vue'
import { cssVar, onCssVar, readableOn, useTheme, type AuraThemeColors, type ThemeInstance } from '../theme'

/** Colores con nombre del sistema. `primary` es el acento del tema. */
export const colorNames = ['primary', 'success', 'info', 'warning', 'error', 'neutral'] as const
export type AuColorName = (typeof colorNames)[number]
/**
 * Un color con nombre del sistema, uno propio definido en el tema (`secondary`, `brand`…)
 * o cualquier color CSS (`#7c5cff`, `rebeccapurple`, `var(--mi-color)`).
 */
export type AuColor = AuColorName | Extract<keyof AuraThemeColors, string> | (string & {})

/** Estilo visual, independiente del color. */
export type AuVariant = 'elevated' | 'flat' | 'tonal' | 'outlined' | 'text' | 'plain'

export function isColorName(c: string): c is AuColorName {
  return (colorNames as readonly string[]).includes(c)
}

/** Variable CSS de cada color del sistema. */
const systemVar: Record<AuColorName, string> = {
  primary: '--au-accent',
  success: '--au-success',
  info: '--au-info',
  warning: '--au-warning',
  error: '--au-error',
  neutral: '--au-text-secondary',
}

function currentTheme(): ThemeInstance | undefined {
  try {
    return useTheme()
  } catch {
    return undefined
  }
}

/**
 * Resolución de nombres de color contra el tema activo. Debe llamarse en `setup`.
 * Devuelve `themeVar(c)`: la variable CSS si `c` es un color del tema (`secondary` →
 * `--au-secondary`), o `undefined` si es un color CSS cualquiera.
 */
export function useThemeColorNames() {
  const theme = currentTheme()
  const vars = computed(() => new Set(Object.keys(theme?.current.value.colors ?? {}).map(cssVar)))
  return (c: string): string | undefined => {
    if (isColorName(c)) return systemVar[c]
    if (!/^[a-zA-Z][\w-]*$/.test(c)) return undefined
    const v = cssVar(c)
    return vars.value.has(v) ? v : undefined
  }
}

/**
 * Convierte un color (del sistema, del tema o CSS) en un valor CSS válido para `style`,
 * `fill`, variables propias… Debe llamarse en `setup`.
 *
 * ```ts
 * const toCss = useColorValue()
 * toCss('secondary') // 'var(--au-secondary)'
 * toCss('#ff0')      // '#ff0'
 * ```
 */
export function useColorValue() {
  const themeVar = useThemeColorNames()
  return (c: AuColor | undefined | null): string | undefined => {
    if (!c) return undefined
    const v = themeVar(c)
    return v ? `var(${v})` : c
  }
}

/**
 * Convierte la prop `color` en clase y variables CSS (`--au-c`, `--au-c-on`, `--au-c-subtle`…)
 * que cada componente usa según su `variant`. Acepta los colores del sistema, los que
 * definas en el tema (`createAura({ theme: { themes: { light: { colors: { brand: '#…' } } } } })`)
 * y cualquier color CSS.
 */
export function useColor(color: () => AuColor | undefined, fallback: AuColorName = 'neutral'): ComputedRef<{ class: string[]; style?: Record<string, string> }> {
  const themeVar = useThemeColorNames()
  return computed(() => {
    const c = color() || fallback
    if (isColorName(c)) return { class: ['au-color', `au-color--${c}`] }
    const v = themeVar(c)
    if (v) {
      const name = v.slice('--au-'.length)
      return {
        class: ['au-color', `au-color--${name}`],
        style: { '--au-c': `var(${v})`, '--au-c-on': `var(${onCssVar(c)}, #fff)` },
      }
    }
    return { class: ['au-color', 'au-color--custom'], style: { '--au-c': c, '--au-c-on': readableOn(c) } }
  })
}
