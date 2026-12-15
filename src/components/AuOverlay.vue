<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch, type CSSProperties } from 'vue'
import { toUnit } from './util'

/**
 * Capa sobre la página con fondo oscurecido (scrim). Es la base de diálogos, paneles y
 * cargas a pantalla completa. Se cierra con Esc o al pulsar fuera (salvo con `persistent`).
 * Con `contained` cubre sólo a su contenedor posicionado en vez de toda la ventana.
 */
const props = withDefaults(
  defineProps<{
    /** Fondo oscurecido: `true`, `false` o un color CSS. */
    scrim?: boolean | string
    /** No se cierra con Esc ni al pulsar fuera (hace una pequeña animación de rebote). */
    persistent?: boolean
    /** Cubre sólo el contenedor más cercano con `position: relative`. */
    contained?: boolean
    /** Dónde se coloca el contenido. */
    location?: 'center' | 'top' | 'bottom' | 'start' | 'end'
    /** Desactiva el scroll de la página mientras está abierta. */
    scrollStrategy?: 'block' | 'none'
    /** Pinta el contenido aunque nunca se haya abierto. */
    eager?: boolean
    /** Clase de la capa del contenido. */
    contentClass?: string | string[] | Record<string, boolean>
    /** Nombre de la transición del contenido. */
    transition?: string | false
    zIndex?: number | string
    width?: number | string
    maxWidth?: number | string
    /** Deshabilitada: no se abre. */
    disabled?: boolean
    /** Dónde se teletransporta (por defecto `body`; `false` la deja en su sitio). */
    attach?: string | boolean
  }>(),
  { scrim: true, location: 'center', scrollStrategy: 'block', transition: 'au-overlay', attach: 'body', zIndex: 2000 },
)
const isActive = defineModel<boolean>({ default: false })
const emit = defineEmits<{
  /** Pulsación fuera del contenido (también con `persistent`). */
  'click:outside': [e: MouseEvent]
  /** Terminó de abrirse. */
  afterEnter: []
  /** Terminó de cerrarse. */
  afterLeave: []
}>()

const content = ref<HTMLElement>()
const bouncing = ref(false)
const booted = ref(props.eager || isActive.value)
watch(isActive, (v) => {
  if (v) booted.value = true
})

function close() {
  if (props.persistent) {
    bouncing.value = true
    setTimeout(() => (bouncing.value = false), 160)
    return
  }
  isActive.value = false
}
function onScrimClick(e: MouseEvent) {
  emit('click:outside', e)
  close()
}

/* --- Escape, bloqueo de scroll y foco --- */
let previousFocus: HTMLElement | null = null
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && isActive.value) {
    e.stopPropagation()
    close()
  }
}
watch(
  isActive,
  (open) => {
    if (typeof document === 'undefined') return
    if (open) {
      previousFocus = document.activeElement as HTMLElement | null
      document.addEventListener('keydown', onKeydown)
      if (props.scrollStrategy === 'block' && !props.contained) document.documentElement.style.overflow = 'hidden'
      nextTick(() => {
        const el = content.value
        if (el && !el.contains(document.activeElement)) (el.querySelector<HTMLElement>('[autofocus], button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? el).focus({ preventScroll: true })
      })
    } else {
      document.removeEventListener('keydown', onKeydown)
      if (props.scrollStrategy === 'block' && !props.contained) document.documentElement.style.overflow = ''
      previousFocus?.focus?.({ preventScroll: true })
    }
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown)
  if (isActive.value && props.scrollStrategy === 'block' && !props.contained) document.documentElement.style.overflow = ''
})

const scrimStyle = computed<CSSProperties>(() => (typeof props.scrim === 'string' ? { background: props.scrim } : {}))
const teleportTo = computed(() => (props.attach === true ? 'body' : props.attach || 'body'))
const disabledTeleport = computed(() => props.attach === false || props.contained)

defineExpose({
  /** Elemento del contenido. */
  contentEl: content,
})
</script>

<template>
  <slot name="activator" :is-active="isActive" :props="{ onClick: () => !disabled && (isActive = !isActive), 'aria-expanded': isActive, 'aria-haspopup': 'dialog' }" />
  <Teleport :to="teleportTo" :disabled="disabledTeleport">
    <div
      v-if="booted"
      class="au-overlay"
      :class="[`au-overlay--${location}`, { 'au-overlay--contained': contained }]"
      :style="{ zIndex }"
    >
      <Transition name="au-fade">
        <div v-if="scrim !== false && isActive" class="au-overlay__scrim" :style="scrimStyle" @click="onScrimClick" />
      </Transition>
      <Transition :name="transition || undefined" :css="!!transition" appear @after-enter="emit('afterEnter')" @after-leave="emit('afterLeave')">
        <div
          v-show="isActive"
          ref="content"
          class="au-overlay__content"
          :class="[contentClass, { 'au-overlay__content--bounce': bouncing }]"
          :style="{ width: toUnit(width), maxWidth: toUnit(maxWidth) }"
          tabindex="-1"
        >
          <slot :is-active="isActive" :close="() => (isActive = false)" />
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style>
.au-overlay { position: fixed; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; }
.au-overlay--contained { position: absolute; }
.au-overlay--top { align-items: flex-start; }
.au-overlay--bottom { align-items: flex-end; }
.au-overlay--start { justify-content: flex-start; }
.au-overlay--end { justify-content: flex-end; }
.au-overlay__scrim { position: absolute; inset: 0; background: var(--au-bg-scrim); pointer-events: auto; }
.au-overlay__content { position: relative; max-height: 100%; outline: none; pointer-events: auto; }
.au-overlay__content--bounce { animation: au-overlay-bounce 160ms var(--au-ease-spring); }
@keyframes au-overlay-bounce { 50% { transform: scale(1.02); } }
.au-overlay-enter-active { transition: opacity var(--au-duration-slow) var(--au-ease-out), transform var(--au-duration-slow) var(--au-ease-out); }
.au-overlay-leave-active { transition: opacity var(--au-duration-fast) var(--au-ease-in), transform var(--au-duration-fast) var(--au-ease-in); }
.au-overlay-enter-from, .au-overlay-leave-to { opacity: 0; transform: scale(var(--au-motion-scale)); }
.au-overlay-bottom-enter-active { transition: transform var(--au-duration-slower) var(--au-ease-out); }
.au-overlay-bottom-leave-active { transition: transform var(--au-duration-slow) var(--au-ease-in); }
.au-overlay-bottom-enter-from, .au-overlay-bottom-leave-to { transform: translateY(100%); }
@media (prefers-reduced-motion: reduce) {
  .au-overlay-enter-from, .au-overlay-leave-to, .au-overlay-bottom-enter-from, .au-overlay-bottom-leave-to { transform: none; }
}
</style>
