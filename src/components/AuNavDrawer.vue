<script setup lang="ts">
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'
import { useDisplay, type Breakpoint } from '../display'
import { AuNavDrawerKey } from './navdrawer'
import { useLayoutItem } from './layout'

/**
 * Cajón de navegación de la aplicación, con el comportamiento de `v-navigation-drawer` de Vuetify:
 *
 * - `v-model` lo muestra u oculta. Sin valor, se abre en escritorio y se cierra en móvil.
 * - `v-model:rail` lo estrecha a solo iconos; `expand-on-hover` lo despliega al pasar el ratón.
 * - Por debajo de `mobile-breakpoint` pasa solo a modo temporal: flota sobre el contenido
 *   con velo, se cierra con Esc, al pulsar fuera, al deslizar o al cambiar de ruta.
 * - `temporary` fuerza ese modo siempre; `permanent` lo impide.
 */
const props = withDefaults(
  defineProps<{
    /** Ancho desplegado (px). */
    width?: number
    /** Ancho en modo rail (px). */
    railWidth?: number
    /** Con `rail`, se despliega sobre el contenido al pasar el ratón. */
    expandOnHover?: boolean
    location?: 'left' | 'right'
    /** Siempre flotante, con velo, como en móvil. */
    temporary?: boolean
    /** Nunca pasa a modo temporal, ni siquiera en móvil. */
    permanent?: boolean
    /** Por debajo de este ancho se comporta como temporal. */
    mobileBreakpoint?: Breakpoint | number
    /** Velo oscuro detrás en modo temporal. */
    scrim?: boolean
    /** Posición absoluta en vez de fija (para dentro de un contenedor). */
    absolute?: boolean
    /** Sin borde lateral. */
    floating?: boolean
    /** No abrir/cerrar deslizando el dedo desde el borde. */
    touchless?: boolean
    /** No abrir/cerrar automáticamente al cruzar el punto de corte. */
    disableResizeWatcher?: boolean
    /** No cerrar al cambiar de ruta en modo temporal. */
    disableRouteWatcher?: boolean
    /** Orden en el layout de AuApp (menor se coloca antes y ocupa el borde completo). */
    order?: number | string
    tag?: string
  }>(),
  { width: 256, railWidth: 56, location: 'left', mobileBreakpoint: 'md', scrim: true, tag: 'aside' },
)
const model = defineModel<boolean | null>({ default: null })
const rail = defineModel<boolean>('rail', { default: false })

const { mobile } = useDisplay(props.mobileBreakpoint)
const isTemporary = computed(() => !props.permanent && (props.temporary || mobile.value))

if (model.value == null) model.value = !isTemporary.value
const isActive = computed(() => !!model.value)

if (!props.disableResizeWatcher) {
  watch(isTemporary, (temp) => (model.value = !temp))
}

/* Cerrar al navegar si está flotando (como Vuetify). */
const instance = getCurrentInstance()
if (!props.disableRouteWatcher) {
  watch(
    () => (instance?.proxy as { $route?: { fullPath: string } } | null)?.$route?.fullPath,
    (to, from) => {
      if (from !== undefined && to !== from && isTemporary.value) model.value = false
    },
  )
}

const hovering = ref(false)
const isRail = computed(() => !isTemporary.value && rail.value)
const expanded = computed(() => isRail.value && props.expandOnHover && hovering.value)
const looksRail = computed(() => isRail.value && !expanded.value)
provide(AuNavDrawerKey, { rail: looksRail, temporary: isTemporary })

/** Ancho que ocupa en el flujo (empuja al contenido). */
const flowWidth = computed(() => (isTemporary.value || !isActive.value ? 0 : isRail.value ? props.railWidth : props.width))
const panelWidth = computed(() => (looksRail.value ? props.railWidth : props.width))

/* Dentro de AuApp/AuLayout se fija a su borde y reserva su ancho en el layout (empuja a AuMain). */
const layoutItem = useLayoutItem({
  position: () => props.location,
  size: flowWidth,
  order: () => props.order,
  absolute: () => props.absolute,
})
const rootStyle = computed(() => ({
  ...(layoutItem?.styles.value ?? {}),
  // Temporal: cubre todo el ancho del layout para que el velo tape el contenido.
  ...(layoutItem && isTemporary.value ? { left: '0px', right: '0px', zIndex: 'var(--au-z-drawer)' } : {}),
  width: layoutItem && isTemporary.value ? 'auto' : `${flowWidth.value}px`,
  '--au-rail-width': `${props.railWidth}px`,
}))

/* Esc cierra el modo temporal. */
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && isTemporary.value && isActive.value) model.value = false
}

/* Deslizar desde el borde para abrir; deslizar hacia fuera para cerrar. */
let touch: { x: number; y: number; open: boolean } | undefined
function onTouchStart(e: TouchEvent) {
  if (props.touchless || !isTemporary.value) return
  const t = e.touches[0]!
  const fromEdge = props.location === 'left' ? t.clientX : innerWidth - t.clientX
  if (isActive.value || fromEdge < 24) touch = { x: t.clientX, y: t.clientY, open: isActive.value }
}
function onTouchEnd(e: TouchEvent) {
  if (!touch) return
  const t = e.changedTouches[0]!
  const dx = (t.clientX - touch.x) * (props.location === 'left' ? 1 : -1)
  const dy = Math.abs(t.clientY - touch.y)
  if (Math.abs(dx) > 60 && Math.abs(dx) > dy) {
    if (!touch.open && dx > 0) model.value = true
    if (touch.open && dx < 0) model.value = false
  }
  touch = undefined
}
onMounted(() => {
  addEventListener('keydown', onKey)
  addEventListener('touchstart', onTouchStart, { passive: true })
  addEventListener('touchend', onTouchEnd, { passive: true })
})
onBeforeUnmount(() => {
  removeEventListener('keydown', onKey)
  removeEventListener('touchstart', onTouchStart)
  removeEventListener('touchend', onTouchEnd)
})

/* La primera colocación no se anima. */
const ready = ref(false)
onMounted(() => requestAnimationFrame(() => (ready.value = true)))

function toggle() {
  model.value = !isActive.value
}
function toggleRail() {
  rail.value = !rail.value
}
defineExpose({ toggle, toggleRail, isTemporary, isActive })
</script>

<template>
  <component
    :is="tag"
    class="au-navdrawer"
    :class="[`au-navdrawer--${location}`, {
      'au-navdrawer--temporary': isTemporary,
      'au-navdrawer--absolute': absolute,
      'au-navdrawer--floating': floating,
      'au-navdrawer--rail': looksRail,
      'au-navdrawer--expanded': expanded,
      'au-navdrawer--layout': !!layoutItem,
    }]"
    :data-active="isActive || undefined"
    :data-ready="ready || undefined"
    :style="rootStyle"
  >
    <div v-if="isTemporary && scrim" class="au-navdrawer__scrim" aria-hidden="true" @click="model = false" />
    <div
      class="au-navdrawer__panel"
      :style="{ width: `${panelWidth}px` }"
      :inert="!isActive || undefined"
      @mouseenter="hovering = true"
      @mouseleave="hovering = false"
    >
      <div v-if="$slots.prepend" class="au-navdrawer__prepend">
        <slot name="prepend" :rail="looksRail" :temporary="isTemporary" :toggle="toggle" :toggle-rail="toggleRail" />
      </div>
      <div class="au-navdrawer__content">
        <slot :rail="looksRail" :temporary="isTemporary" :toggle="toggle" :toggle-rail="toggleRail" />
      </div>
      <div v-if="$slots.append" class="au-navdrawer__append">
        <slot name="append" :rail="looksRail" :temporary="isTemporary" :toggle="toggle" :toggle-rail="toggleRail" />
      </div>
    </div>
  </component>
</template>

<style>
.au-navdrawer {
  position: relative;
  flex: none;
  height: 100%;
  min-height: 0;
  z-index: var(--au-z-sticky);
}
.au-navdrawer__panel {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--au-bg-panel);
  border-right: 1px solid var(--au-border);
  color: var(--au-text);
}
.au-navdrawer--right .au-navdrawer__panel { left: auto; right: 0; border-right: 0; border-left: 1px solid var(--au-border); }
.au-navdrawer--floating .au-navdrawer__panel { border: 0; }
.au-navdrawer__prepend, .au-navdrawer__append { flex: none; }
.au-navdrawer__content { flex: 1; min-height: 0; overflow-x: hidden; overflow-y: auto; }

/* Oculto: se desliza fuera por su lado. */
.au-navdrawer:not([data-active]) .au-navdrawer__panel { transform: translateX(-100%); visibility: hidden; }
.au-navdrawer--right:not([data-active]) .au-navdrawer__panel { transform: translateX(100%); }

/* Rail desplegado por hover: flota sobre el contenido. */
.au-navdrawer--expanded .au-navdrawer__panel { box-shadow: var(--au-shadow-popup); }

/* Temporal (móvil): flota sobre todo, con velo. */
.au-navdrawer--temporary { position: static; width: 0; }
.au-navdrawer--temporary .au-navdrawer__panel { position: fixed; z-index: var(--au-z-drawer); border: 0; }
.au-navdrawer--temporary[data-active] .au-navdrawer__panel { box-shadow: var(--au-shadow-dialog); }
.au-navdrawer--absolute .au-navdrawer__panel,
.au-navdrawer--absolute .au-navdrawer__scrim { position: absolute; }
.au-navdrawer__scrim {
  position: fixed;
  inset: 0;
  z-index: var(--au-z-drawer);
  background: rgb(0 0 0 / 0.32);
  opacity: 0;
  pointer-events: none;
}
.au-navdrawer--temporary[data-active] .au-navdrawer__scrim { opacity: 1; pointer-events: auto; }

/* Movimiento (solo tras la primera colocación). */
.au-navdrawer[data-ready] { transition: width var(--au-duration-slow) var(--au-ease-in-out); }
.au-navdrawer[data-ready] .au-navdrawer__panel {
  transition:
    width var(--au-duration-slow) var(--au-ease-in-out),
    transform var(--au-duration-slow) var(--au-ease-in-out),
    box-shadow var(--au-duration-slow) var(--au-ease),
    visibility 0s linear var(--au-duration-slow);
}
.au-navdrawer[data-ready][data-active] .au-navdrawer__panel { transition-delay: 0s, 0s, 0s, 0s; }
.au-navdrawer[data-ready] .au-navdrawer__scrim { transition: opacity var(--au-duration-slow) var(--au-ease); }
/* Dentro de AuApp/AuLayout: el layout le da posición (fixed/absolute) y desplazamientos. */
.au-navdrawer--layout { height: auto; }
.au-navdrawer--layout.au-navdrawer--temporary { pointer-events: none; }
.au-navdrawer--layout.au-navdrawer--temporary .au-navdrawer__panel { position: absolute; pointer-events: auto; }
.au-navdrawer--layout.au-navdrawer--temporary .au-navdrawer__scrim { position: absolute; }
.au-navdrawer--layout[data-ready] {
  transition:
    width var(--au-duration-slow) var(--au-ease-in-out),
    top var(--au-duration-slow) var(--au-ease-in-out),
    bottom var(--au-duration-slow) var(--au-ease-in-out);
}
</style>
