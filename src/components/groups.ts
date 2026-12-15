/* Claves de inyección de los contenedores con selección (ver group.ts). */
import type { ComputedRef, InjectionKey } from 'vue'
import type { GroupContext } from './group'
import type { AuColor, AuVariant } from './color'

export const AuItemGroupKey: InjectionKey<GroupContext> = Symbol.for('aura:item-group')
export const AuTagGroupKey: InjectionKey<GroupContext> = Symbol.for('aura:tag-group')
export const AuSlideGroupKey: InjectionKey<GroupContext> = Symbol.for('aura:slide-group')
export const AuWindowKey: InjectionKey<GroupContext> = Symbol.for('aura:window')
export const AuButtonToggleKey: InjectionKey<GroupContext> = Symbol.for('aura:button-toggle')
export const AuBottomNavigationKey: InjectionKey<GroupContext> = Symbol.for('aura:bottom-navigation')

/** Valores por defecto que AuButtonGroup / AuBottomNavigation pasan a sus AuButton. */
export interface ButtonDefaults {
  color: ComputedRef<AuColor | undefined>
  variant: ComputedRef<AuVariant | undefined>
  size: ComputedRef<'sm' | 'md' | 'lg' | undefined>
  /** Grupo de selección (AuButtonGroup con `v-model`, AuBottomNavigation). */
  group?: GroupContext
}
export const AuButtonDefaultsKey: InjectionKey<ButtonDefaults> = Symbol.for('aura:button-defaults')

/** Valores por defecto que AuTagGroup pasa a sus AuTag. */
export interface TagDefaults {
  /** Los tags elegidos muestran una marca de verificación. */
  filter: ComputedRef<boolean>
  color: ComputedRef<string | undefined>
}
export const AuTagDefaultsKey: InjectionKey<TagDefaults> = Symbol.for('aura:tag-defaults')
