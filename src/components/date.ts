/* Utilidades de fechas de AuDatePicker, AuDateInput y AuCalendar (sin dependencias). */

/** Una fecha o algo que se pueda convertir: `Date`, ISO (`'2026-03-14'`) o milisegundos. */
export type DateLike = Date | string | number

/** Convierte a `Date` a medianoche local. `'2026-03-14'` se lee como fecha local, no UTC. */
export function toDate(value: DateLike | null | undefined): Date | null {
  if (value == null || value === '') return null
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : startOfDay(value)
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number)
    return new Date(y!, m! - 1, d!)
  }
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : startOfDay(d)
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
export const isSameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
export const isSameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)
export const addMonths = (d: Date, n: number) => {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1)
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate()
  return new Date(target.getFullYear(), target.getMonth(), Math.min(d.getDate(), last))
}
export const daysBetween = (a: Date, b: Date) => Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / 86400000)

/** `YYYY-MM-DD` en hora local. */
export function toISODate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Semana ISO 8601 del año. */
export function weekNumber(d: Date): number {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = date.getUTCDay() || 7
  date.setUTCDate(date.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1))
  return Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
}

/**
 * Semanas (filas de 7 días) que cubren el mes de `month`, empezando en `firstDayOfWeek`
 * (0 = domingo, 1 = lunes). Incluye días del mes anterior y siguiente para completar.
 */
export function monthWeeks(month: Date, firstDayOfWeek = 1, fixedWeeks = false): Date[][] {
  const first = new Date(month.getFullYear(), month.getMonth(), 1)
  const offset = (first.getDay() - firstDayOfWeek + 7) % 7
  let cursor = addDays(first, -offset)
  const weeks: Date[][] = []
  do {
    const week: Date[] = []
    for (let i = 0; i < 7; i++) {
      week.push(cursor)
      cursor = addDays(cursor, 1)
    }
    weeks.push(week)
  } while (cursor.getMonth() === month.getMonth() || (fixedWeeks && weeks.length < 6))
  return weeks
}

/** Nombres cortos de los días empezando en `firstDayOfWeek`. */
export function weekdayNames(locale: string, firstDayOfWeek = 1, format: 'narrow' | 'short' | 'long' = 'narrow'): string[] {
  const fmt = new Intl.DateTimeFormat(locale, { weekday: format })
  // 2024-01-07 fue domingo.
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2024, 0, 7 + ((firstDayOfWeek + i) % 7))))
}

/** Nombres de los meses. */
export function monthNames(locale: string, format: 'short' | 'long' = 'long'): string[] {
  const fmt = new Intl.DateTimeFormat(locale, { month: format })
  return Array.from({ length: 12 }, (_, i) => fmt.format(new Date(2024, i, 1)))
}

/** Formatea con `Intl.DateTimeFormat`. */
export const formatDate = (d: Date, locale: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, options).format(d)

/** Lee una fecha escrita a mano en el orden del idioma (`14/03/2026`, `3/14/2026`) o ISO. */
export function parseDate(text: string, locale = 'es'): Date | null {
  const t = text.trim()
  if (!t) return null
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(t)) return toDate(t.replace(/-(\d)(?=-|$)/g, '-0$1'))
  const nums = t.split(/[^\d]+/).filter(Boolean).map(Number)
  if (nums.length !== 3) return null
  const order = new Intl.DateTimeFormat(locale).formatToParts(new Date(2024, 10, 22)).filter((p) => ['day', 'month', 'year'].includes(p.type)).map((p) => p.type)
  const parts: Record<string, number> = {}
  order.forEach((type, i) => (parts[type] = nums[i]!))
  let year = parts.year!
  if (year < 100) year += 2000
  const d = new Date(year, parts.month! - 1, parts.day!)
  return d.getMonth() === parts.month! - 1 ? d : null
}
