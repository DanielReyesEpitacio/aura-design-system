import type { ComputedRef, InjectionKey } from 'vue'

/** Lo que un AuNavDrawer comparte con su contenido (AuNav lo usa para plegarse en modo rail). */
export interface NavDrawerContext {
  /** true mientras se ve estrecho (rail sin expandir por hover). */
  rail: ComputedRef<boolean>
  /** true si está en modo móvil/temporal (flotando sobre el contenido). */
  temporary: ComputedRef<boolean>
}

export const AuNavDrawerKey: InjectionKey<NavDrawerContext> = Symbol.for('aura:nav-drawer')
