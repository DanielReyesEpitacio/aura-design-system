/**
 * Componentes de transición listos para usar alrededor de contenido que aparece y desaparece.
 * Todos aceptan `group` (para listas, usa `TransitionGroup`), `mode`, `appear` y `disabled`,
 * y respetan la preferencia de movimiento reducido.
 *
 * @example
 * ```vue
 * <AuFadeTransition><div v-if="visible">Hola</div></AuFadeTransition>
 * <AuExpandTransition><div v-show="abierto">Detalle</div></AuExpandTransition>
 * <AuSlideYTransition group><li v-for="i in items" :key="i.id">{{ i.name }}</li></AuSlideYTransition>
 * ```
 */
import { defineComponent, h, Transition, TransitionGroup, type PropType } from 'vue'
import { collapseHooks } from './transitions'

const commonProps = {
  /** Usa `TransitionGroup` (para listas con `v-for`). */
  group: Boolean,
  /** `out-in` o `in-out`. */
  mode: String as PropType<'in-out' | 'out-in' | 'default'>,
  /** Anima también al montar. */
  appear: Boolean,
  /** Sin animación. */
  disabled: Boolean,
  /** Etiqueta del contenedor con `group`. */
  tag: { type: String, default: undefined },
}

function cssTransition(name: string, componentName: string) {
  return defineComponent({
    name: componentName,
    props: commonProps,
    setup(props, { slots, attrs }) {
      return () => {
        const transitionProps = { ...attrs, name: props.disabled ? '' : name, css: !props.disabled, appear: props.appear }
        return props.group
          ? h(TransitionGroup, { ...transitionProps, tag: props.tag }, slots)
          : h(Transition, { ...transitionProps, mode: props.mode }, slots)
      }
    },
  })
}

function expandTransition(axis: 'x' | 'y', componentName: string) {
  return defineComponent({
    name: componentName,
    props: commonProps,
    setup(props, { slots, attrs }) {
      const hooks = collapseHooks(axis)
      return () => {
        const transitionProps = props.disabled ? { ...attrs } : { ...attrs, ...hooks, appear: props.appear }
        return props.group
          ? h(TransitionGroup, { ...transitionProps, tag: props.tag }, slots)
          : h(Transition, { ...transitionProps, mode: props.mode }, slots)
      }
    },
  })
}

/** Aparece y desaparece con un fundido. */
export const AuFadeTransition = cssTransition('au-fade', 'AuFadeTransition')
/** Crece desde el centro con un ligero zoom. */
export const AuScaleTransition = cssTransition('au-scale', 'AuScaleTransition')
/** Entra deslizándose en horizontal. */
export const AuSlideXTransition = cssTransition('au-slide-x', 'AuSlideXTransition')
/** Entra deslizándose en horizontal desde el otro lado. */
export const AuSlideXReverseTransition = cssTransition('au-slide-x-reverse', 'AuSlideXReverseTransition')
/** Entra deslizándose en vertical. */
export const AuSlideYTransition = cssTransition('au-slide-y', 'AuSlideYTransition')
/** Entra deslizándose en vertical desde abajo. */
export const AuSlideYReverseTransition = cssTransition('au-slide-y-reverse', 'AuSlideYReverseTransition')
/** Desplaza contenido horizontalmente (cambios de valor, carruseles de texto). */
export const AuScrollXTransition = cssTransition('au-scroll-x', 'AuScrollXTransition')
/** Desplaza contenido verticalmente (contadores, cifras que cambian). */
export const AuScrollYTransition = cssTransition('au-scroll-y', 'AuScrollYTransition')
/** Sube desde abajo como una hoja (paneles en móvil). */
export const AuDialogBottomTransition = cssTransition('au-overlay-bottom', 'AuDialogBottomTransition')
/** Se despliega y pliega en altura, empujando lo que hay debajo. */
export const AuExpandTransition = expandTransition('y', 'AuExpandTransition')
/** Se despliega y pliega en anchura. */
export const AuExpandXTransition = expandTransition('x', 'AuExpandXTransition')
