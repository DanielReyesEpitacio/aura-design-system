/**
 * Transiciones JS reutilizables para cosas que aparecen y desaparecen del flujo
 * (avisos, chips, pestañas, toasts). Se usan con `<Transition v-bind="hooks" :css="false">`
 * o `<TransitionGroup v-bind="hooks" :css="false">`.
 *
 * Al cerrar, el elemento se desvanece y se encoge (alto o ancho, con su padding,
 * margen y el `gap` del contenedor), así los vecinos se deslizan en vez de saltar.
 * Respeta la preferencia de movimiento reducido.
 */
import { useMotion } from '../motion'

type Axis = 'x' | 'y'

export interface CollapseOptions {
  /** Desplazamiento extra al salir, p. ej. `translateX(24px)`. */
  leaveTransform?: string
  /** Desplazamiento de partida al entrar. */
  enterTransform?: string
}

function cssTime(el: Element, name: string, fallback: number) {
  const v = getComputedStyle(el).getPropertyValue(name).trim()
  if (v.endsWith('ms')) return parseFloat(v)
  if (v.endsWith('s')) return parseFloat(v) * 1000
  return fallback
}
function cssEase(el: Element, name: string) {
  return getComputedStyle(el).getPropertyValue(name).trim() || 'ease'
}

function keyframes(el: HTMLElement, axis: Axis) {
  const cs = getComputedStyle(el)
  const parent = el.parentElement ? getComputedStyle(el.parentElement) : undefined
  const isFlexOrGrid = !!parent && /flex|grid/.test(parent.display)
  const gap = isFlexOrGrid ? parseFloat(axis === 'x' ? parent!.columnGap : parent!.rowGap) || 0 : 0
  const rect = el.getBoundingClientRect()

  if (axis === 'x') {
    const full: Keyframe = {
      width: `${rect.width}px`,
      paddingLeft: cs.paddingLeft,
      paddingRight: cs.paddingRight,
      marginRight: cs.marginRight,
      opacity: 1,
    }
    const empty: Keyframe = {
      width: '0px',
      paddingLeft: '0px',
      paddingRight: '0px',
      marginRight: `${-gap}px`,
      opacity: 0,
    }
    return { full, empty }
  }
  const full: Keyframe = {
    height: `${rect.height}px`,
    paddingTop: cs.paddingTop,
    paddingBottom: cs.paddingBottom,
    marginBottom: cs.marginBottom,
    opacity: 1,
  }
  const empty: Keyframe = {
    height: '0px',
    paddingTop: '0px',
    paddingBottom: '0px',
    marginBottom: `${-gap}px`,
    opacity: 0,
  }
  return { full, empty }
}

/**
 * Llama a `done` cuando acaba la animación. Usa la promesa `finished` (no espera al siguiente frame)
 * y un tope de tiempo por si la pestaña está en segundo plano y los frames no avanzan.
 */
function whenDone(anim: Animation, duration: number, done: () => void) {
  let called = false
  const finish = () => {
    if (called) return
    called = true
    done()
  }
  anim.finished.then(finish, finish)
  setTimeout(finish, duration + 100)
}

/** Hooks de entrada/salida que encogen en el eje dado (`y` = alto, `x` = ancho). */
export function collapseHooks(axis: Axis = 'y', options: CollapseOptions = {}) {
  const motion = useMotion()
  const reduced = () => motion.reduced.value || typeof (Element.prototype as Partial<Element>).animate !== 'function'

  return {
    css: false,
    onEnter(el: Element, done: () => void) {
      const node = el as HTMLElement
      if (reduced()) return done()
      const { full, empty } = keyframes(node, axis)
      const duration = cssTime(node, '--au-duration-slow', 240)
      node.style.overflow = 'hidden'
      const anim = node.animate(
        [
          { ...empty, transform: options.enterTransform ?? 'none' },
          { ...full, transform: 'none' },
        ],
        { duration, easing: cssEase(node, '--au-ease-out') },
      )
      whenDone(anim, duration, () => {
        node.style.overflow = ''
        done()
      })
    },
    onLeave(el: Element, done: () => void) {
      const node = el as HTMLElement
      if (reduced()) return done()
      const { full, empty } = keyframes(node, axis)
      node.style.overflow = 'hidden'
      node.style.pointerEvents = 'none'
      const duration = cssTime(node, '--au-duration-medium', 180)
      const anim = node.animate(
        [
          { ...full, transform: 'none' },
          { ...empty, transform: options.leaveTransform ?? 'none' },
        ],
        { duration, easing: cssEase(node, '--au-ease-in-out'), fill: 'forwards' },
      )
      whenDone(anim, duration, done)
    },
  }
}
