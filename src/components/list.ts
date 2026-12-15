/* Estado compartido entre AuList, AuListGroup y AuListItem. */
import { inject, type ComputedRef, type InjectionKey } from 'vue'
import type { IconName } from './icons'

/** Cómo se eligen elementos con `selectable`. */
export type ListSelectStrategy = 'single-leaf' | 'leaf' | 'independent' | 'single-independent'
/** Cómo se abren los grupos: `single` (uno por nivel), `multiple` o `list` (se cierran al elegir). */
export type ListOpenStrategy = 'single' | 'multiple' | 'list'
export type ListDensity = 'default' | 'comfortable' | 'compact'
export type ListLines = false | 'one' | 'two' | 'three'

/** Elemento de la prop `items` de AuList. */
export interface ListItem {
  title?: string
  subtitle?: string
  value?: unknown
  /** `divider` pinta un separador y `subheader` un encabezado de sección. */
  type?: 'item' | 'divider' | 'subheader'
  prependIcon?: IconName
  appendIcon?: IconName
  disabled?: boolean
  to?: string
  href?: string
  children?: ListItem[]
  /** Props extra para el AuListItem de este elemento. */
  props?: Record<string, unknown>
  [key: string]: unknown
}

export interface ListContext {
  density: ComputedRef<ListDensity>
  lines: ComputedRef<ListLines>
  nav: ComputedRef<boolean>
  slim: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  color: ComputedRef<string | undefined>
  selectable: ComputedRef<boolean>
  activatable: ComputedRef<boolean>
  isSelected: (value: unknown) => boolean
  isActivated: (value: unknown) => boolean
  isOpen: (value: unknown) => boolean
  select: (value: unknown, on: boolean, isLeaf: boolean, e?: Event) => void
  activate: (value: unknown, on: boolean, isLeaf: boolean, e?: Event) => void
  open: (value: unknown, on: boolean, e?: Event) => void
  /** Elige un elemento hoja: con `openStrategy: 'list'` cierra los grupos abiertos. */
  onLeafClick: () => void
}

export const AuListKey: InjectionKey<ListContext> = Symbol.for('aura:list')

/** Profundidad de anidado dentro de grupos (para la sangría). */
export const AuListDepthKey: InjectionKey<number> = Symbol.for('aura:list-depth')

/** Contexto de la lista más cercana, si la hay. */
export const useList = () => inject(AuListKey, null)
