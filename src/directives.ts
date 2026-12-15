/**
 * Directivas de Aura. `createAura()` las registra globalmente (`v-click-outside`, `v-intersect`…);
 * también se pueden importar y registrar una a una.
 *
 * @example
 * ```vue
 * <div v-click-outside="cerrar">…</div>
 * <img v-intersect="(visible) => visible && cargar()" />
 * <div v-resize="onResize" />
 * <div v-scroll.self="onScroll" style="overflow: auto" />
 * <div v-touch="{ left: siguiente, right: anterior }" />
 * ```
 */
import type { Directive, DirectiveBinding } from 'vue'

/* ------------------------------------------------------------ click-outside */

export interface ClickOutsideOptions {
  /** Se llama al pulsar fuera del elemento. */
  handler: (e: MouseEvent) => void
  /** Devuelve `false` para ignorar una pulsación concreta. */
  closeConditional?: (e: MouseEvent) => boolean
  /** Elementos que cuentan como «dentro» además del propio. */
  include?: () => HTMLElement[]
}
type ClickOutsideValue = ((e: MouseEvent) => void) | ClickOutsideOptions
const outsideHandlers = new WeakMap<HTMLElement, (e: MouseEvent) => void>()

/**
 * Llama a la función al pulsar fuera del elemento (menús, paneles, editores en línea).
 * @example `<div v-click-outside="cerrar" />` o `v-click-outside="{ handler: cerrar, include: () => [boton] }"`
 */
export const vClickOutside: Directive<HTMLElement, ClickOutsideValue> = {
  mounted(el, binding) {
    const handler = (e: MouseEvent) => {
      const value = binding.value
      const opts: ClickOutsideOptions = typeof value === 'function' ? { handler: value } : value
      const target = e.target as Node
      if (!target.isConnected) return
      const inside = [el, ...(opts.include?.() ?? [])].some((node) => node.contains(target))
      if (inside || opts.closeConditional?.(e) === false) return
      opts.handler(e)
    }
    outsideHandlers.set(el, handler)
    // En el siguiente tick, para no capturar el mismo clic que montó el elemento.
    setTimeout(() => document.addEventListener('click', handler, true))
  },
  unmounted(el) {
    const handler = outsideHandlers.get(el)
    if (handler) document.removeEventListener('click', handler, true)
  },
}

/* ---------------------------------------------------------------- intersect */

type IntersectHandler = (isIntersecting: boolean, entries: IntersectionObserverEntry[], observer: IntersectionObserver) => void
export interface IntersectOptions {
  handler: IntersectHandler
  options?: IntersectionObserverInit
}
const intersectObservers = new WeakMap<HTMLElement, IntersectionObserver>()

/**
 * Avisa cuando el elemento entra o sale de la vista. Modificadores: `.once` (sólo la primera vez que entra),
 * `.quiet` (no avisa en la comprobación inicial).
 * @example `<div v-intersect.once="(visible) => visible && cargarMas()" />`
 */
export const vIntersect: Directive<HTMLElement, IntersectHandler | IntersectOptions> = {
  mounted(el, binding) {
    if (typeof IntersectionObserver === 'undefined') return
    const { handler, options } = typeof binding.value === 'function' ? { handler: binding.value, options: undefined } : binding.value
    let initial = true
    const observer = new IntersectionObserver((entries, obs) => {
      const isIntersecting = entries.some((e) => e.isIntersecting)
      if (!(binding.modifiers.quiet && initial)) {
        if (!binding.modifiers.once || isIntersecting) handler(isIntersecting, entries, obs)
        if (binding.modifiers.once && isIntersecting) obs.disconnect()
      }
      initial = false
    }, options)
    observer.observe(el)
    intersectObservers.set(el, observer)
  },
  unmounted(el) {
    intersectObservers.get(el)?.disconnect()
  },
}

/* ------------------------------------------------------------------- resize */

const resizeHandlers = new WeakMap<HTMLElement, { observer?: ResizeObserver; onWindow?: () => void }>()

/**
 * Llama a la función cuando cambia el tamaño de la ventana, o del propio elemento con `.self`.
 * `.quiet` no la llama al montar.
 * @example `<div v-resize="onResize" />` · `<div v-resize.self="(entry) => ancho = entry.contentRect.width" />`
 */
export const vResize: Directive<HTMLElement, (entry?: ResizeObserverEntry) => void> = {
  mounted(el, binding) {
    if (binding.modifiers.self && typeof ResizeObserver !== 'undefined') {
      let first = true
      const observer = new ResizeObserver(([entry]) => {
        if (!(first && binding.modifiers.quiet)) binding.value(entry)
        first = false
      })
      observer.observe(el)
      resizeHandlers.set(el, { observer })
      return
    }
    const onWindow = () => binding.value()
    window.addEventListener('resize', onWindow, { passive: true })
    resizeHandlers.set(el, { onWindow })
    if (!binding.modifiers.quiet) onWindow()
  },
  unmounted(el) {
    const h = resizeHandlers.get(el)
    h?.observer?.disconnect()
    if (h?.onWindow) window.removeEventListener('resize', h.onWindow)
  },
}

/* ------------------------------------------------------------------- scroll */

const scrollHandlers = new WeakMap<HTMLElement, { target: EventTarget; handler: EventListener }>()

/**
 * Llama a la función al hacer scroll en la ventana, en el propio elemento (`.self`)
 * o en el elemento que indique el argumento (`v-scroll:#panel`).
 * @example `<div v-scroll="onScroll" />` · `<div v-scroll.self="onScroll" style="overflow: auto" />`
 */
export const vScroll: Directive<HTMLElement, (e: Event) => void> = {
  mounted(el, binding) {
    const target: EventTarget = binding.modifiers.self ? el : binding.arg ? document.querySelector(binding.arg) ?? window : window
    const handler: EventListener = (e) => binding.value(e)
    target.addEventListener('scroll', handler, { passive: true })
    scrollHandlers.set(el, { target, handler })
  },
  unmounted(el) {
    const h = scrollHandlers.get(el)
    h?.target.removeEventListener('scroll', h.handler)
  },
}

/* ------------------------------------------------------------------- mutate */

const mutateObservers = new WeakMap<HTMLElement, MutationObserver>()

/**
 * Avisa cuando cambia el contenido o los atributos del elemento (MutationObserver).
 * Modificadores: `.attr`, `.char`, `.child`, `.sub` (por defecto todos), `.once`, `.immediate`.
 * @example `<div v-mutate.child="onCambio" />`
 */
export const vMutate: Directive<HTMLElement, (mutations: MutationRecord[], observer: MutationObserver) => void> = {
  mounted(el, binding: DirectiveBinding) {
    const m = binding.modifiers
    const any = m.attr || m.char || m.child || m.sub
    const options: MutationObserverInit = {
      attributes: any ? !!m.attr : true,
      characterData: any ? !!m.char : true,
      childList: any ? !!m.child : true,
      subtree: any ? !!m.sub : true,
    }
    const observer = new MutationObserver((mutations, obs) => {
      binding.value(mutations, obs)
      if (m.once) obs.disconnect()
    })
    observer.observe(el, options)
    mutateObservers.set(el, observer)
    if (m.immediate) binding.value([], observer)
  },
  unmounted(el) {
    mutateObservers.get(el)?.disconnect()
  },
}

/* -------------------------------------------------------------------- touch */

export interface TouchHandlers {
  left?: (e: PointerEvent) => void
  right?: (e: PointerEvent) => void
  up?: (e: PointerEvent) => void
  down?: (e: PointerEvent) => void
  start?: (e: PointerEvent) => void
  move?: (e: PointerEvent) => void
  end?: (e: PointerEvent) => void
}
const touchHandlers = new WeakMap<HTMLElement, Record<string, EventListener>>()

/**
 * Gestos de deslizar con el dedo o el puntero: `left`, `right`, `up`, `down`,
 * y `start` / `move` / `end` para seguir el gesto.
 * @example `<div v-touch="{ left: siguiente, right: anterior }" />`
 */
export const vTouch: Directive<HTMLElement, TouchHandlers> = {
  mounted(el, binding) {
    let sx = 0
    let sy = 0
    let active = false
    const onDown = (e: Event) => {
      const p = e as PointerEvent
      active = true
      sx = p.clientX
      sy = p.clientY
      binding.value.start?.(p)
    }
    const onMove = (e: Event) => active && binding.value.move?.(e as PointerEvent)
    const onUp = (e: Event) => {
      if (!active) return
      active = false
      const p = e as PointerEvent
      const dx = p.clientX - sx
      const dy = p.clientY - sy
      const h = binding.value
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 16) (dx < 0 ? h.left : h.right)?.(p)
      else if (Math.abs(dy) > 16) (dy < 0 ? h.up : h.down)?.(p)
      h.end?.(p)
    }
    const handlers = { pointerdown: onDown, pointermove: onMove, pointerup: onUp, pointercancel: () => (active = false) }
    for (const [name, fn] of Object.entries(handlers)) el.addEventListener(name, fn as EventListener, { passive: true })
    touchHandlers.set(el, handlers as Record<string, EventListener>)
  },
  unmounted(el) {
    for (const [name, fn] of Object.entries(touchHandlers.get(el) ?? {})) el.removeEventListener(name, fn)
  },
}

/* ------------------------------------------------------------------- ripple */

const rippleHandlers = new WeakMap<HTMLElement, EventListener>()

/**
 * Onda sutil al pulsar, desde el punto de contacto. `v-ripple="false"` la desactiva;
 * `.center` la lanza desde el centro. Respeta el movimiento reducido.
 * @example `<button v-ripple>Guardar</button>`
 */
export const vRipple: Directive<HTMLElement, boolean | undefined> = {
  mounted(el, binding) {
    const handler = (e: Event) => {
      if (binding.value === false || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const p = e as PointerEvent
      const rect = el.getBoundingClientRect()
      const size = Math.hypot(rect.width, rect.height) * 2
      const x = binding.modifiers.center ? rect.width / 2 : p.clientX - rect.left
      const y = binding.modifiers.center ? rect.height / 2 : p.clientY - rect.top
      const wave = document.createElement('span')
      wave.className = 'au-ripple'
      Object.assign(wave.style, { width: `${size}px`, height: `${size}px`, left: `${x - size / 2}px`, top: `${y - size / 2}px` })
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative'
      el.style.overflow = 'hidden'
      el.appendChild(wave)
      wave.addEventListener('animationend', () => wave.remove())
    }
    el.addEventListener('pointerdown', handler)
    rippleHandlers.set(el, handler)
  },
  unmounted(el) {
    const handler = rippleHandlers.get(el)
    if (handler) el.removeEventListener('pointerdown', handler)
  },
}

/** Todas las directivas, por nombre de registro (`click-outside` → `v-click-outside`). */
export const directives = {
  'click-outside': vClickOutside,
  intersect: vIntersect,
  resize: vResize,
  scroll: vScroll,
  mutate: vMutate,
  touch: vTouch,
  ripple: vRipple,
} as const
export type AuraDirectiveName = keyof typeof directives

declare module 'vue' {
  export interface GlobalDirectives {
    vClickOutside: typeof vClickOutside
    vIntersect: typeof vIntersect
    vResize: typeof vResize
    vScroll: typeof vScroll
    vMutate: typeof vMutate
    vTouch: typeof vTouch
    vRipple: typeof vRipple
  }
}
