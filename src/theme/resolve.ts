import { lightColors } from './defaults'
import type { ResolvedTheme, ThemeColorKey, ThemeColors, ThemeDefinition } from './types'

/** `bgSelectedInactive` → `--au-bg-selected-inactive`, `chart1` → `--au-chart-1`. */
export const cssVar = (key: string) =>
  key.startsWith('--') ? key : `--au-${key.replace(/^au-/, '').replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`).replace(/(\d+)$/, '-$1')}`

const mix = (a: string, pct: number, b: string) => `color-mix(in srgb, ${a} ${pct}%, ${b})`

/** Luminancia relativa de un color hex (null si no es hex). */
function luminance(color: string): number | null {
  let h = color.trim().replace('#', '')
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(h)) return null
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

/** Texto legible sobre un fondo: blanco o casi negro, el de mayor contraste. */
export function readableOn(color: string) {
  const l = luminance(color)
  if (l === null) return '#ffffff'
  return (1.05) / (l + 0.05) >= (l + 0.05) / 0.05 ? '#ffffff' : '#111111'
}

/** Tonos que se derivan del acento cuando el tema no los fija. */
function deriveFromAccent(accent: string, dark: boolean, canvas: string): Partial<ThemeColors> {
  const subtle = dark ? mix(accent, 22, canvas) : mix(accent, 9, 'white')
  return {
    accentHover: mix(accent, dark ? 86 : 90, 'black'),
    accentPressed: mix(accent, dark ? 74 : 80, 'black'),
    accentSubtle: subtle,
    onAccent: readableOn(accent),
    focus: accent,
    bgSelected: dark ? mix(accent, 38, canvas) : mix(accent, 22, 'white'),
    textLink: dark ? mix(accent, 80, 'white') : mix(accent, 78, 'black'),
    info: accent,
    infoBg: subtle,
    infoBorder: dark ? mix(accent, 50, canvas) : mix(accent, 30, 'white'),
  }
}

/** Resuelve la herencia de un tema y devuelve todos sus valores finales. */
export function resolveTheme(name: string, themes: Record<string, ThemeDefinition>, seen = new Set<string>()): ResolvedTheme {
  const def = themes[name]
  if (!def) throw new Error(`[Aura] El tema «${name}» no está registrado.`)
  if (seen.has(name)) throw new Error(`[Aura] Herencia circular en el tema «${name}».`)
  seen.add(name)

  const baseName = def.extends ?? (name.startsWith('__') ? undefined : def.dark ? 'dark' : 'light')
  const base = baseName ? resolveTheme(baseName, themes, seen) : undefined
  const dark = def.dark ?? base?.dark ?? false
  const own = def.colors ?? {}

  let colors = { ...(base?.colors ?? {}), ...own } as ThemeColors & Record<string, string>
  if (own.accent && base) {
    const derived = deriveFromAccent(own.accent, dark, colors.bgCanvas)
    for (const k of Object.keys(derived) as ThemeColorKey[]) {
      if (!(k in own)) colors = { ...colors, [k]: derived[k]! }
    }
  }

  return {
    name,
    label: def.label ?? name,
    dark,
    colors,
    variables: { ...(base?.variables ?? {}), ...(def.variables ?? {}) },
  }
}

/** Colores que no son del sistema: los que añade la app (`secondary`, `brand`…). */
export function customColorKeys(colors: Record<string, string>) {
  return Object.keys(colors).filter((k) => !(k in lightColors) && !/^on([A-Z]|-)/.test(k))
}

/** `--au-brand` → `--au-on-brand`: variable del texto legible sobre un color del tema. */
export const onCssVar = (key: string) => `--au-on-${cssVar(key).slice('--au-'.length)}`

/** Bloque de declaraciones CSS de un tema resuelto. */
export function themeDeclarations(t: ResolvedTheme) {
  const lines = [`color-scheme: ${t.dark ? 'dark' : 'light'};`]
  const declared = new Set<string>()
  for (const [k, v] of Object.entries(t.colors)) {
    lines.push(`${cssVar(k)}: ${v};`)
    declared.add(cssVar(k))
  }
  // Texto legible sobre cada color propio, salvo que el tema lo fije (`onBrand`).
  for (const k of customColorKeys(t.colors)) {
    if (!declared.has(onCssVar(k))) lines.push(`${onCssVar(k)}: ${readableOn(t.colors[k]!)};`)
  }
  for (const [k, v] of Object.entries(t.variables)) lines.push(`${cssVar(k)}: ${v};`)
  return lines.join(' ')
}

/** Hoja de estilos completa: `:root` con el tema activo y un selector por tema para anidar. */
export function generateCss(themes: Record<string, ThemeDefinition>, active: string) {
  const out: string[] = []
  for (const name of Object.keys(themes)) {
    if (name.startsWith('__')) continue
    const t = resolveTheme(name, themes)
    const decl = themeDeclarations(t)
    if (name === active) out.unshift(`:root { ${decl} }`)
    out.push(`[data-theme="${name}"] { ${decl} }`)
  }
  return out.join('\n')
}
