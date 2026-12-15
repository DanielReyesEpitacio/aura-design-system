import type { App, Component, Directive } from 'vue'
import { createTheme, type ThemeInstance, type ThemeOptions } from './theme'
import { createMotion, type MotionInstance, type MotionPreference } from './motion'
import { components as allComponents, type AuraComponentName } from './components/all'
import { directives as allDirectives } from './directives'
import { installDefaults, type AuraDefaults } from './components/defaults'
import { AuLocaleKey, createLocale, type AuraLocaleOptions, type LocaleInstance } from './components/locale'

export interface AuraOptions {
  theme?: ThemeOptions
  /** Animaciones: `'system'` (respeta prefers-reduced-motion), `'full'` o `'reduced'`. Por defecto `'system'`. */
  motion?: MotionPreference
  /**
   * Qué componentes registrar globalmente:
   * - `true` (por defecto): todos, así `<AuButton>` funciona en cualquier plantilla sin importarlo.
   * - `false`: ninguno; los importas tú donde los uses.
   * - una lista de nombres (`['AuButton', 'AuTextField']`) o un objeto `{ Nombre: Componente }`.
   */
  components?: boolean | AuraComponentName[] | Record<string, Component>
  /**
   * Registra las directivas `v-click-outside`, `v-intersect`, `v-resize`, `v-scroll`,
   * `v-mutate`, `v-touch` y `v-ripple`. Por defecto `true`.
   */
  directives?: boolean
  /**
   * Valores por defecto de las props para toda la app: por componente, anidados
   * (dentro de un componente) o `global` para cualquiera que tenga esa prop.
   *
   * ```ts
   * defaults: {
   *   global: { rounded: 'lg' },
   *   AuTextField: { variant: 'outlined' },
   *   AuCard: { AuButton: { variant: 'text' } },
   * }
   * ```
   */
  defaults?: AuraDefaults
  /**
   * Idioma de los textos de los componentes, fechas y números (`'es'` por defecto).
   *
   * ```ts
   * locale: { locale: 'en', messages: { fr: { noData: 'Aucune donnée' } } }
   * ```
   */
  locale?: AuraLocaleOptions
}

export interface Aura {
  theme: ThemeInstance
  motion: MotionInstance
  /** Idioma: `aura.locale.current.value = 'en'` lo cambia en toda la app. */
  locale: LocaleInstance
  install(app: App): void
}

// Los componentes genéricos (AuSelect<T>…) no encajan en el tipo `Component`, pero en ejecución lo son.
const registry = allComponents as unknown as Record<AuraComponentName, Component>

function resolveComponents(option: AuraOptions['components'] = true): Record<string, Component> {
  if (option === false) return {}
  if (option === true) return registry
  if (Array.isArray(option)) return Object.fromEntries(option.map((name) => [name, registry[name]]))
  return option
}

/**
 * Plugin de Aura Design System. Instala el tema, el movimiento y registra los componentes.
 *
 * ```ts
 * createApp(App).use(createAura({
 *   theme: {
 *     defaultTheme: 'system',
 *     themes: { marca: { colors: { accent: '#7c5cff' } } },
 *   },
 * }))
 * ```
 */
export function createAura(options: AuraOptions = {}): Aura {
  const theme = createTheme(options.theme)
  const motion = createMotion(options.motion)
  const locale = createLocale(options.locale)
  return {
    theme,
    motion,
    locale,
    install(app) {
      app.use(theme)
      app.provide(AuLocaleKey, locale)
      // Antes de montar nada: Vue fija las opciones de las props la primera vez que las usa.
      installDefaults(app, registry, options.defaults)
      for (const [name, component] of Object.entries(resolveComponents(options.components))) {
        // No pisa un componente que la app ya haya registrado con el mismo nombre.
        if (!app.component(name)) app.component(name, component)
      }
      if (options.directives !== false) {
        for (const [name, directive] of Object.entries(allDirectives)) {
          if (!app.directive(name)) app.directive(name, directive as Directive)
        }
      }
    },
  }
}
