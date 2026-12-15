/** Utilidades compartidas por AuRow y AuCol (rejilla de 12 columnas, como la de Vuetify). */

/** Puntos de corte con prefijo, en el orden en que se aplican (de menor a mayor). */
export const gridBreakpoints = ['sm', 'md', 'lg', 'xl', 'xxl'] as const
export type GridBreakpoint = (typeof gridBreakpoints)[number]

export type GridAlign = 'start' | 'center' | 'end' | 'baseline' | 'stretch'
export type GridJustify = 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly'
export type GridAlignContent = 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly' | 'stretch'
export type GridAlignSelf = 'auto' | 'start' | 'end' | 'center' | 'baseline' | 'stretch'

/** Columnas: número de 1 a 12, `'auto'` (ancho de su contenido) o `true` (reparte el espacio libre). */
export type GridCols = boolean | 'auto' | number | `${number}`
export type GridOffset = number | `${number}`
export type GridOrder = number | `${number}` | 'first' | 'last'

/** Clave de una prop responsiva: `align` + `md` → `alignMd`. */
export function bpKey<P extends string>(prop: P, bp: GridBreakpoint): `${P}${Capitalize<GridBreakpoint>}` {
  return `${prop}${bp[0]!.toUpperCase()}${bp.slice(1)}` as `${P}${Capitalize<GridBreakpoint>}`
}

/**
 * Convierte una prop responsiva en clases y variables CSS. Por cada punto de corte con valor
 * añade la clase `${base}--${name}-${bp}` y la variable `--au-${name}-${bp}`; el CSS de cada
 * componente aplica esa variable dentro de su media query.
 */
export function responsive(
  props: Record<string, unknown>,
  prop: string,
  name: string,
  base: string,
  map: (v: unknown) => string | number | undefined = (v) => v as string,
): { classes: string[]; style: Record<string, string | number> } {
  const classes: string[] = []
  const style: Record<string, string | number> = {}
  const add = (value: unknown, suffix: string) => {
    if (value == null || value === false || value === '') return
    const v = map(value)
    if (v == null) return
    classes.push(`${base}--${name}${suffix}`)
    style[`--au-${name}${suffix}`] = v
  }
  add(props[prop], '')
  for (const bp of gridBreakpoints) add(props[bpKey(prop, bp)], `-${bp}`)
  return { classes, style }
}
