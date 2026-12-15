/**
 * Idioma de los textos de Aura (botones, avisos, etiquetas accesibles) y de fechas y números.
 *
 * ```ts
 * createAura({
 *   locale: {
 *     locale: 'en',                       // idioma inicial ('es' por defecto)
 *     fallback: 'es',
 *     messages: { fr: { noData: 'Aucune donnée', … } },
 *     rtl: { ar: true },
 *   },
 * })
 *
 * const { current, t, isRtl } = useLocale()
 * current.value = 'en'                    // cambia el idioma en caliente
 * ```
 *
 * Para una sola zona usa `AuLocaleProvider`.
 */
import { computed, getCurrentInstance, inject, provide, ref, type ComputedRef, type InjectionKey, type Ref } from 'vue'

/** Textos de la interfaz. Amplíalo con `declare module` si añades claves propias. */
export interface AuraMessages {
  noData: string
  loading: string
  close: string
  search: string
  rowsPerPage: string
  all: string
  /** `{0}–{1} de {2}` */
  pageRange: string
  firstPage: string
  prevPage: string
  nextPage: string
  lastPage: string
  selectAll: string
  selectRow: string
  expandRow: string
  'datePicker.title': string
  'hotkey.or': string
  'hotkey.then': string
  'stepper.prev': string
  'stepper.next': string
  'chat.placeholder': string
  'chat.send': string
  'chat.attach': string
  'chat.emoji': string
  'chat.typing': string
  'chat.typingMany': string
  'chat.typingTwo': string
  'chat.typingShort': string
  'chat.edited': string
  'chat.sending': string
  'chat.sent': string
  'chat.delivered': string
  'chat.read': string
  'chat.error': string
  'chat.retry': string
  'chat.remove': string
  'chat.newMessages': string
  'chat.back': string
  'chat.you': string
  'chat.reply': string
  'chat.react': string
  'command.placeholder': string
  'command.noData': string
  'command.navigate': string
  'command.select': string
  'command.close': string
  'pull.pull': string
  'pull.release': string
  'pull.refreshing': string
  'video.play': string
  'video.pause': string
  'video.mute': string
  'video.unmute': string
  'video.fullscreen': string
  'video.exitFullscreen': string
  'video.seek': string
  'video.volume': string
  'video.error': string
}

export const es: AuraMessages = {
  noData: 'No hay datos',
  loading: 'Cargando…',
  close: 'Cerrar',
  search: 'Buscar',
  rowsPerPage: 'Filas por página',
  all: 'Todas',
  pageRange: '{0}–{1} de {2}',
  firstPage: 'Primera página',
  prevPage: 'Página anterior',
  nextPage: 'Página siguiente',
  lastPage: 'Última página',
  selectAll: 'Seleccionar todo',
  selectRow: 'Seleccionar fila',
  expandRow: 'Expandir fila',
  'datePicker.title': 'Elegir fecha',
  'hotkey.or': 'o',
  'hotkey.then': 'luego',
  'stepper.prev': 'Anterior',
  'stepper.next': 'Siguiente',
  'chat.placeholder': 'Escribe un mensaje…',
  'chat.send': 'Enviar',
  'chat.attach': 'Adjuntar archivo',
  'chat.emoji': 'Emoji',
  'chat.typing': '{0} está escribiendo…',
  'chat.typingMany': '{0} y {1} más están escribiendo…',
  'chat.typingTwo': '{0} y {1} están escribiendo…',
  'chat.typingShort': 'escribiendo…',
  'chat.edited': 'editado',
  'chat.sending': 'Enviando',
  'chat.sent': 'Enviado',
  'chat.delivered': 'Entregado',
  'chat.read': 'Leído',
  'chat.error': 'No se pudo enviar',
  'chat.retry': 'Reintentar',
  'chat.remove': 'Quitar',
  'chat.newMessages': 'Mensajes nuevos',
  'chat.back': 'Volver',
  'chat.you': 'Tú',
  'chat.reply': 'Responder',
  'chat.react': 'Añadir reacción',
  'command.placeholder': 'Escribe un comando o busca…',
  'command.noData': 'Sin resultados',
  'command.navigate': 'navegar',
  'command.select': 'elegir',
  'command.close': 'cerrar',
  'pull.pull': 'Desliza para actualizar',
  'pull.release': 'Suelta para actualizar',
  'pull.refreshing': 'Actualizando…',
  'video.play': 'Reproducir',
  'video.pause': 'Pausa',
  'video.mute': 'Silenciar',
  'video.unmute': 'Activar sonido',
  'video.fullscreen': 'Pantalla completa',
  'video.exitFullscreen': 'Salir de pantalla completa',
  'video.seek': 'Posición del vídeo',
  'video.volume': 'Volumen',
  'video.error': 'No se pudo cargar el vídeo',
}

export const en: AuraMessages = {
  noData: 'No data available',
  loading: 'Loading…',
  close: 'Close',
  search: 'Search',
  rowsPerPage: 'Rows per page',
  all: 'All',
  pageRange: '{0}–{1} of {2}',
  firstPage: 'First page',
  prevPage: 'Previous page',
  nextPage: 'Next page',
  lastPage: 'Last page',
  selectAll: 'Select all',
  selectRow: 'Select row',
  expandRow: 'Expand row',
  'datePicker.title': 'Select date',
  'hotkey.or': 'or',
  'hotkey.then': 'then',
  'stepper.prev': 'Back',
  'stepper.next': 'Next',
  'chat.placeholder': 'Write a message…',
  'chat.send': 'Send',
  'chat.attach': 'Attach file',
  'chat.emoji': 'Emoji',
  'chat.typing': '{0} is typing…',
  'chat.typingMany': '{0} and {1} more are typing…',
  'chat.typingTwo': '{0} and {1} are typing…',
  'chat.typingShort': 'typing…',
  'chat.edited': 'edited',
  'chat.sending': 'Sending',
  'chat.sent': 'Sent',
  'chat.delivered': 'Delivered',
  'chat.read': 'Read',
  'chat.error': 'Couldn\'t send',
  'chat.retry': 'Retry',
  'chat.remove': 'Remove',
  'chat.newMessages': 'New messages',
  'chat.back': 'Back',
  'chat.you': 'You',
  'chat.reply': 'Reply',
  'chat.react': 'Add reaction',
  'command.placeholder': 'Type a command or search…',
  'command.noData': 'No results',
  'command.navigate': 'navigate',
  'command.select': 'select',
  'command.close': 'close',
  'pull.pull': 'Pull to refresh',
  'pull.release': 'Release to refresh',
  'pull.refreshing': 'Refreshing…',
  'video.play': 'Play',
  'video.pause': 'Pause',
  'video.mute': 'Mute',
  'video.unmute': 'Unmute',
  'video.fullscreen': 'Full screen',
  'video.exitFullscreen': 'Exit full screen',
  'video.seek': 'Video position',
  'video.volume': 'Volume',
  'video.error': 'The video could not be loaded',
}

export type MessageKey = keyof AuraMessages | (string & {})
type Messages = Record<string, Partial<AuraMessages> & { [key: string]: string | undefined }>

export interface AuraLocaleOptions {
  /** Idioma inicial (`'es'` por defecto). Admite variantes: `es-MX` usa `es` si no hay `es-MX`. */
  locale?: string
  /** Idioma de respaldo para claves que falten (`'es'` por defecto). */
  fallback?: string
  /** Textos por idioma; se mezclan con los de serie (`es`, `en`). */
  messages?: Messages
  /** Idiomas que se escriben de derecha a izquierda (`ar`, `he`, `fa` y `ur` ya lo están). */
  rtl?: Record<string, boolean>
}

export interface LocaleInstance {
  /** Idioma actual. Asígnale otro para cambiarlo. */
  current: Ref<string>
  fallback: Ref<string>
  messages: Ref<Messages>
  /** `true` si el idioma actual va de derecha a izquierda. */
  isRtl: ComputedRef<boolean>
  /** Texto traducido. `{0}`, `{1}`… se sustituyen por `params`. */
  t: (key: MessageKey, ...params: unknown[]) => string
  /** Número con el formato del idioma. */
  n: (value: number, options?: Intl.NumberFormatOptions) => string
}

export const AuLocaleKey: InjectionKey<LocaleInstance> = Symbol.for('aura:locale')

const defaultRtl: Record<string, boolean> = { ar: true, he: true, fa: true, ur: true }

function lookup(messages: Messages, locale: string, key: string): string | undefined {
  return messages[locale]?.[key] ?? messages[locale.split('-')[0]!]?.[key]
}

/** Crea una instancia de idioma. `parent` hace que herede lo que no se fije (para zonas). */
export function createLocale(options: AuraLocaleOptions = {}, parent?: LocaleInstance): LocaleInstance {
  const current = ref(options.locale ?? parent?.current.value ?? 'es')
  const fallback = ref(options.fallback ?? parent?.fallback.value ?? 'es')
  const base: Messages = { es: es as Messages[string], en: en as Messages[string] }
  for (const [k, v] of Object.entries(options.messages ?? {})) base[k] = { ...(base[k] ?? {}), ...v }
  const messages = ref<Messages>(base)
  const rtl = { ...defaultRtl, ...(options.rtl ?? {}) }
  const isRtl = computed(() => rtl[current.value] ?? rtl[current.value.split('-')[0]!] ?? false)
  const t = (key: MessageKey, ...params: unknown[]) => {
    const raw =
      lookup(messages.value, current.value, key) ??
      (parent && lookup(parent.messages.value, current.value, key)) ??
      lookup(messages.value, fallback.value, key) ??
      String(key)
    return params.length ? raw.replace(/\{(\d+)\}/g, (m, i) => (params[+i] !== undefined ? String(params[+i]) : m)) : raw
  }
  const n = (value: number, opts?: Intl.NumberFormatOptions) => {
    try {
      return value.toLocaleString(current.value, opts)
    } catch {
      return String(value)
    }
  }
  return { current, fallback, messages, isRtl, t, n }
}

let globalLocale: LocaleInstance | undefined
/** Idioma activo: el de la zona (`AuLocaleProvider`), el del plugin o español por defecto. */
export function useLocale(): LocaleInstance {
  const injected = getCurrentInstance() ? inject(AuLocaleKey, undefined) : undefined
  return injected ?? (globalLocale ??= createLocale())
}

/** Publica un idioma para los descendientes (lo usa `AuLocaleProvider`). */
export function provideLocale(options: () => Omit<AuraLocaleOptions, 'rtl'> & { rtl?: boolean | Record<string, boolean> }) {
  const parent = useLocale()
  const instance: LocaleInstance = {
    t: () => '',
    n: () => '',
    current: computed({
      get: () => options().locale ?? parent.current.value,
      set: (v) => (parent.current.value = v),
    }) as Ref<string>,
    fallback: computed(() => options().fallback ?? parent.fallback.value) as Ref<string>,
    messages: computed(() => {
      const out: Messages = { ...parent.messages.value }
      for (const [k, v] of Object.entries(options().messages ?? {})) out[k] = { ...(out[k] ?? {}), ...v }
      return out
    }) as Ref<Messages>,
    isRtl: computed(() => {
      const r = options().rtl
      if (typeof r === 'boolean') return r
      const loc = instance.current.value
      const base = loc.split('-')[0]!
      const own = r?.[loc] ?? r?.[base]
      if (own !== undefined) return own
      if (loc === parent.current.value) return parent.isRtl.value
      return defaultRtl[loc] ?? defaultRtl[base] ?? false
    }),
  }
  // t y n leen de la instancia combinada
  instance.t = (key, ...params) => {
    const loc = instance.current.value
    const raw = lookup(instance.messages.value, loc, key) ?? lookup(instance.messages.value, instance.fallback.value, key) ?? String(key)
    return params.length ? raw.replace(/\{(\d+)\}/g, (m, i) => (params[+i] !== undefined ? String(params[+i]) : m)) : raw
  }
  instance.n = (value, opts) => {
    try {
      return value.toLocaleString(instance.current.value, opts)
    } catch {
      return String(value)
    }
  }
  provide(AuLocaleKey, instance)
  return instance
}
