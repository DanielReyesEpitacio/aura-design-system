import {
  computed, getCurrentInstance, inject, nextTick, ref, shallowRef, watch, watchEffect,
  type App, type ComputedRef, type InjectionKey, type Ref, type WritableComputedRef,
} from 'vue'
import { defaultThemes, rootThemes } from './defaults'
import { generateCss, resolveTheme } from './resolve'
import type { ResolvedTheme, ThemeDefinition, ThemeOptions } from './types'

export * from './types'
export { lightColors, darkColors } from './defaults'
export { resolveTheme, generateCss, cssVar, onCssVar, readableOn } from './resolve'

export interface ThemeInstance {
  /** Tema aplicado ahora mismo. Asignarlo equivale a `change()`. */
  name: WritableComputedRef<string>
  /** Lo que eligió el usuario: un nombre de tema o `'system'`. */
  preference: Ref<string>
  /** El tema aplicado, con la herencia ya resuelta. */
  current: ComputedRef<ResolvedTheme>
  isDark: ComputedRef<boolean>
  /** Todos los temas registrados (también los internos). */
  themes: Ref<Record<string, ThemeDefinition>>
  /** Nombres públicos (sin los que empiezan por `_`), en orden de registro. */
  names: ComputedRef<string[]>
  /** Cambia de tema; acepta `'system'`. Anima el cambio según `transition`. */
  change(name: string): void
  /** Transición al cambiar de tema; se puede modificar en caliente. */
  transition: Ref<'reveal' | 'fade' | 'none'>
  /** Alterna entre dos temas (por defecto, los de modo sistema). */
  toggle(pair?: [string, string]): void
  /** Pasa al siguiente tema de la lista (por defecto, todos los públicos). */
  cycle(list?: string[]): void
  /** Registra o reemplaza un tema en tiempo de ejecución. */
  define(name: string, definition: ThemeDefinition): void
  /** Elimina un tema registrado en tiempo de ejecución. */
  remove(name: string): void
  /** Resuelve cualquier tema registrado. */
  resolve(name: string): ResolvedTheme
}

export const AuraThemeKey: InjectionKey<ThemeInstance> = Symbol.for('aura:theme')
let globalInstance: ThemeInstance | undefined

/** Une la definición del usuario con la de un tema base del sistema (`light` / `dark`). */
function mergeBuiltin(base: ThemeDefinition, user: ThemeDefinition): ThemeDefinition {
  return {
    ...base,
    ...user,
    extends: user.extends ?? base.extends,
    colors: { ...(base.colors ?? {}), ...(user.colors ?? {}) },
    variables: { ...(base.variables ?? {}), ...(user.variables ?? {}) },
  }
}

/** Crea la instancia de temas. Normalmente se usa a través de `createAura()`. */
export function createTheme(options: ThemeOptions = {}): ThemeInstance & { install(app: App): void } {
  const system = options.system ?? { light: 'light', dark: 'dark' }
  const storageKey = options.storageKey === undefined ? 'aura-theme' : options.storageKey
  const canUseDom = typeof window !== 'undefined'

  const initial: Record<string, ThemeDefinition> = { ...rootThemes, ...defaultThemes }
  for (const [name, def] of Object.entries(options.themes ?? {})) {
    initial[name] = initial[name] && !name.startsWith('__') ? mergeBuiltin(initial[name]!, def) : def
  }
  const themes = ref(initial)

  const stored = canUseDom && storageKey ? localStorage.getItem(storageKey) : null
  const preference = ref(stored && (stored === 'system' || stored in initial) ? stored : (options.defaultTheme ?? 'system'))

  let mounted = false
  const transition = ref(options.transition ?? 'reveal')

  const media = canUseDom ? matchMedia('(prefers-color-scheme: dark)') : undefined
  const systemDark = shallowRef(media?.matches ?? false)
  media?.addEventListener('change', (e) => animate(() => (systemDark.value = e.matches)))

  /* Último punto donde el usuario pulsó: origen del efecto «reveal». */
  let pointer: { x: number; y: number } | undefined
  if (canUseDom) {
    addEventListener('pointerdown', (e) => (pointer = { x: e.clientX, y: e.clientY }), { capture: true, passive: true })
    addEventListener('keydown', () => (pointer = undefined), { capture: true, passive: true })
  }
  const motionReduced = () => {
    if (!canUseDom) return true
    const m = document.documentElement.getAttribute('data-au-motion')
    if (m === 'reduced') return true
    if (m === 'full') return false
    return matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  /** Aplica un cambio de tema envuelto en una View Transition, si se puede. */
  function animate(update: () => void) {
    const doc = canUseDom ? (document as Document & { startViewTransition?: (cb: () => Promise<void>) => { ready: Promise<void> } }) : undefined
    if (!doc?.startViewTransition || transition.value === 'none' || motionReduced() || !mounted) return update()
    const root = doc.documentElement
    root.setAttribute('data-au-theme-transition', transition.value)
    const origin = pointer ?? { x: innerWidth / 2, y: innerHeight / 2 }
    const vt = doc.startViewTransition(async () => {
      update()
      await nextTick()
    })
    if (transition.value === 'reveal') {
      vt.ready.then(() => {
        const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y))
        root.animate(
          { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${r}px at ${origin.x}px ${origin.y}px)`] },
          { duration: 520, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
        )
      }).catch(() => {})
    }
  }

  const name = computed<string>({
    get: () => {
      const p = preference.value === 'system' ? (systemDark.value ? system.dark : system.light) : preference.value
      return p in themes.value ? p : 'light'
    },
    set: (v) => change(v),
  })
  const current = computed(() => resolveTheme(name.value, themes.value))
  const isDark = computed(() => current.value.dark)
  const names = computed(() => Object.keys(themes.value).filter((n) => !n.startsWith('_')))

  function change(next: string) {
    if (next !== 'system' && !(next in themes.value)) {
      console.warn(`[Aura] El tema «${next}» no está registrado.`)
      return
    }
    if (next === preference.value) return
    animate(() => (preference.value = next))
  }
  function toggle(pair?: [string, string]) {
    // Sin par (o usado directamente como @click, que pasa el evento): claro ⇄ oscuro del modo sistema.
    if (!Array.isArray(pair)) return change(isDark.value ? system.light : system.dark)
    change(name.value === pair[0] ? pair[1] : pair[0])
  }
  function cycle(list: string[] = names.value) {
    const i = list.indexOf(name.value)
    change(list[(i + 1) % list.length]!)
  }
  function define(themeName: string, definition: ThemeDefinition) {
    const existing = themes.value[themeName]
    const def = (themeName === 'light' || themeName === 'dark') && existing ? mergeBuiltin(defaultThemes[themeName]!, definition) : definition
    themes.value = { ...themes.value, [themeName]: def }
  }
  function remove(themeName: string) {
    if (themeName in defaultThemes || themeName.startsWith('__')) return
    const { [themeName]: _, ...rest } = themes.value
    themes.value = rest
    if (preference.value === themeName) preference.value = 'system'
  }

  const instance: ThemeInstance = {
    name, preference, current, isDark, themes, names, transition,
    change, toggle, cycle, define, remove,
    resolve: (n) => resolveTheme(n, themes.value),
  }

  function mount() {
    if (mounted || !canUseDom) return
    mounted = true
    const style = document.createElement('style')
    style.id = 'aura-theme'
    if (options.cspNonce) style.nonce = options.cspNonce
    document.head.appendChild(style)
    watchEffect(() => (style.textContent = generateCss(themes.value, name.value)))
    watchEffect(() => {
      const root = document.documentElement
      root.setAttribute('data-theme', name.value)
      root.setAttribute('data-au-mode', isDark.value ? 'dark' : 'light')
    })
    if (storageKey) watch(preference, (p) => localStorage.setItem(storageKey, p))
  }

  globalInstance = instance
  return Object.assign(instance, {
    install(app: App) {
      app.provide(AuraThemeKey, instance)
      mount()
    },
  })
}

/**
 * Acceso al sistema de temas. Dentro de un componente lo inyecta; fuera
 * (stores, utilidades) devuelve la instancia creada por `createAura()`.
 */
export function useTheme(): ThemeInstance {
  const injected = getCurrentInstance() ? inject(AuraThemeKey, undefined) : undefined
  const theme = injected ?? globalInstance
  if (!theme) throw new Error('[Aura] No hay sistema de temas: instala el plugin con app.use(createAura()).')
  return theme
}
