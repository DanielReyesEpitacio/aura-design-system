/**
 * Valores por defecto de las props, para toda la app o para una zona.
 *
 * ```ts
 * createAura({
 *   defaults: {
 *     global: { rounded: 'lg' },                       // cualquier componente con esa prop
 *     AuTextField: { variant: 'outlined' },
 *     AuButton: { variant: 'tonal', color: 'primary' },
 *     AuCard: { AuButton: { variant: 'text' } },      // AuButton dentro de un AuCard
 *   },
 * })
 * ```
 *
 * Prioridad: la prop que pases en la plantilla › los defaults del componente (el más cercano:
 * `AuDefaultsProvider` o anidados en un padre) › `global` › el valor por defecto del componente.
 */
import {
  computed,
  getCurrentInstance,
  inject,
  provide,
  type App,
  type Component,
  type ComputedRef,
  type InjectionKey,
  type VNodeProps,
} from 'vue'
import type { AuraComponentName, AuraComponents } from './all'

/* ------------------------------------------------------------------ tipos */

/** Props públicas de un componente (también de los genéricos como `AuSelect<T>`). */
type PropsOf<C> = C extends new (...args: any) => { $props: infer P }
  ? P
  : C extends (props: infer P, ...args: any) => any
    ? P
    : Record<string, unknown>

type Settable<P> = Partial<Omit<P, keyof VNodeProps | 'class' | 'style' | `on${Capitalize<string>}`>>

/** Defaults de un componente: sus props y, anidados, los de los componentes que contenga. */
export type ComponentDefaults<C> = Settable<PropsOf<C>> & NestedDefaults

/** Defaults por nombre de componente (`AuButton`, `AuTextField`…). */
export type NestedDefaults = { [K in Exclude<AuraComponentName, 'AuDefaultsProvider'>]?: ComponentDefaults<AuraComponents[K]> }

/** Opción `defaults` de `createAura()` y prop de `AuDefaultsProvider`. */
export type AuraDefaults = NestedDefaults & {
  /** Props que se aplican a cualquier componente que las tenga (`rounded`, `density`…). */
  global?: Record<string, unknown>
}

/* ------------------------------------------------------------- contexto */

type DefaultsMap = Record<string, Record<string, unknown> | undefined>
export const AuDefaultsKey: InjectionKey<ComputedRef<DefaultsMap>> = Symbol.for('aura:defaults')

const isComponentKey = (k: string) => /^Au[A-Z]/.test(k)
const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype

/** Mezcla dos mapas de defaults: por componente (y por `global`) gana `next`. */
export function mergeDefaults(base: DefaultsMap, next: DefaultsMap): DefaultsMap {
  const out: DefaultsMap = { ...base }
  for (const [key, value] of Object.entries(next)) {
    out[key] = isPlainObject(value) && isPlainObject(out[key]) ? { ...out[key], ...value } : (value as Record<string, unknown> | undefined)
  }
  return out
}

/** Defaults activos en este punto del árbol. */
export function useDefaults(): ComputedRef<DefaultsMap> | undefined {
  return getCurrentInstance() ? inject(AuDefaultsKey, undefined) : undefined
}

/** Publica defaults para los descendientes, mezclados con los que ya hubiera. */
export function provideDefaults(defaults: () => AuraDefaults | undefined): ComputedRef<DefaultsMap> {
  const parent = useDefaults()
  const merged: ComputedRef<DefaultsMap> = computed<DefaultsMap>(() => mergeDefaults(parent?.value ?? {}, (defaults() ?? {}) as DefaultsMap))
  provide(AuDefaultsKey, merged)
  return merged
}

/**
 * `true` si la prop vino escrita en la plantilla (no del default). Sirve para que un grupo
 * (`AuButtonGroup`…) pueda ganar a los defaults globales pero no a una prop explícita.
 */
export function useExplicitProps() {
  const vnodeProps = getCurrentInstance()?.vnode.props ?? {}
  return (key: string) => {
    const kebab = key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
    return (key in vnodeProps && vnodeProps[key] !== undefined) || (kebab in vnodeProps && vnodeProps[kebab] !== undefined)
  }
}

/* ------------------------------------------------- parche de componentes */

interface PropOption {
  type?: unknown
  default?: unknown
  skipFactory?: boolean
  required?: boolean
}
const patched = new WeakSet<object>()
const hasOwn = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k)
const isBooleanType = (type: unknown) => type === Boolean || (Array.isArray(type) && type.includes(Boolean))

/**
 * Hace que las props de un componente lean su valor por defecto del contexto de defaults.
 * Vue llama al `default` de una prop con la instancia activa, así que puede usar `inject`.
 */
function patchComponent(name: string, component: Component) {
  const comp = component as { props?: Record<string, PropOption | unknown>; setup?: (props: unknown, ctx: unknown) => unknown }
  if (patched.has(comp)) return
  patched.add(comp)

  const props = comp.props
  if (props && !Array.isArray(props)) {
    for (const [key, raw] of Object.entries(props)) {
      const opt: PropOption = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as PropOption) : { type: raw }
      // Las props de tipo función (o con default sin factoría) no admiten un default calculado.
      if (opt.type === Function || opt.skipFactory) continue
      const hadDefault = hasOwn(opt, 'default')
      const original = opt.default
      const fallback = (rawProps: unknown) => {
        if (hadDefault) return typeof original === 'function' ? (original as (p: unknown) => unknown)(rawProps) : original
        return isBooleanType(opt.type) ? false : undefined
      }
      props[key] = {
        ...opt,
        default(rawProps: unknown) {
          const ctx = useDefaults()?.value
          if (ctx) {
            const own = ctx[name]
            if (own && hasOwn(own, key)) return own[key]
            const global = ctx.global
            if (global && hasOwn(global, key)) return global[key]
          }
          return fallback(rawProps)
        },
      }
    }
  }

  // Defaults anidados: `AuCard: { AuButton: {…} }` se aplican a lo que haya dentro del AuCard.
  const setup = comp.setup
  if (typeof setup === 'function') {
    // Dos parámetros declarados: Vue sólo pasa el contexto (`expose`, `emit`…) si `setup.length > 1`.
    comp.setup = function (this: unknown, props: unknown, ctx: unknown) {
      const scope = useDefaults()
      const own = scope?.value[name]
      if (own && Object.keys(own).some(isComponentKey)) {
        provideDefaults(() => {
          const nested = scope!.value[name] ?? {}
          return Object.fromEntries(Object.entries(nested).filter(([k]) => isComponentKey(k))) as AuraDefaults
        })
      }
      return setup.call(this, props, ctx)
    }
  }
}

/** Instala los defaults de la app y prepara los componentes para leerlos. */
export function installDefaults(app: App, components: Record<string, Component>, defaults: AuraDefaults = {}) {
  for (const [name, component] of Object.entries(components)) patchComponent(name, component)
  app.provide(AuDefaultsKey, computed(() => defaults as DefaultsMap))
}
