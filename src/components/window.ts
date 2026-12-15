/* Estado compartido entre AuWindow / AuCarousel y sus elementos. */
import type { ComputedRef, InjectionKey, Ref } from 'vue'

export interface WindowState {
  /** El cambio actual va hacia atrás (anima en sentido contrario). */
  isReversed: Ref<boolean>
  /** Eje de la animación. */
  direction: ComputedRef<'horizontal' | 'vertical'>
  /** Hay una transición en curso (para fijar el alto del contenedor). */
  transitionCount: Ref<number>
  /** Alto del elemento que entra, en px. */
  transitionHeight: Ref<string | undefined>
}
export const AuWindowStateKey: InjectionKey<WindowState> = Symbol.for('aura:window-state')
