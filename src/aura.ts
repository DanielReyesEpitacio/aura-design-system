import type { App, Component } from 'vue'
import { createTheme, type ThemeInstance, type ThemeOptions } from './theme'
import { createMotion, type MotionInstance, type MotionPreference } from './motion'
import { components as allComponents, type AuraComponentName } from './components/all'

export interface AuraOptions {
  theme?: ThemeOptions
  /** Animaciones: `'system'` (respeta prefers-reduced-motion), `'full'` o `'reduced'`. Por defecto `'system'`. */
  motion?: MotionPreference
  /**
   * Qué componentes registrar globalmente (como en `createVuetify({ components })`):
   * - `true` (por defecto): todos, así `<AuButton>` funciona en cualquier plantilla sin importarlo.
   * - `false`: ninguno; los importas tú donde los uses.
   * - una lista de nombres (`['AuButton', 'AuTextField']`) o un objeto `{ Nombre: Componente }`.
   */
  components?: boolean | AuraComponentName[] | Record<string, Component>
}

export interface Aura {
  theme: ThemeInstance
  motion: MotionInstance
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
  return {
    theme,
    motion,
    install(app) {
      app.use(theme)
      for (const [name, component] of Object.entries(resolveComponents(options.components))) {
        // No pisa un componente que la app ya haya registrado con el mismo nombre.
        if (!app.component(name)) app.component(name, component)
      }
    },
  }
}
