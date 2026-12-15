<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import AuIcon from './AuIcon.vue'
import AuProgress from './AuProgress.vue'
import type { IconName } from './icons'
import { useColor, type AuColor } from './color'

/**
 * Aviso breve en una esquina de la pantalla controlado con `v-model`: se cierra solo
 * tras `timeout` ms (se pausa al pasar el ratón). Para avisos lanzados desde código
 * en cualquier parte de la app, `useToast()` + `AuToaster`; para una cola, `AuSnackbarQueue`.
 */
export interface SnackbarProps {
  /** Texto del aviso (también slot `text` o `default`). */
  text?: string
  /** Título en negrita. */
  title?: string
  /** Milisegundos hasta cerrarse. `-1` = no se cierra solo. */
  timeout?: number | string
  /** Color del aviso. */
  color?: AuColor
  /** `elevated` (por defecto), `flat`, `tonal` u `outlined`. */
  variant?: 'elevated' | 'flat' | 'tonal' | 'outlined'
  /** Icono delante del texto. */
  prependIcon?: IconName
  /** Dónde aparece: `bottom` (centro), `top`, `bottom left`, `top right`… */
  location?: string
  /** Acciones debajo del texto en vez de a la derecha. */
  vertical?: boolean
  /** Muestra la barra de tiempo restante. */
  timer?: boolean | string
  /** Botón X para cerrar. */
  closable?: boolean
  /** Queda en su contenedor posicionado en vez de en la ventana. */
  contained?: boolean
  /** Multilínea: más alto, para textos largos. */
  multiLine?: boolean
  zIndex?: number | string
}
const props = withDefaults(defineProps<SnackbarProps>(), { timeout: 5000, variant: 'elevated', location: 'bottom', zIndex: 2100 })
const isActive = defineModel<boolean>({ default: false })

const remaining = ref(100)
let timer: ReturnType<typeof setTimeout> | undefined
let frame = 0
let startedAt = 0
let left = 0
function start(ms = Number(props.timeout)) {
  stop()
  if (!isActive.value || ms < 0) return
  left = ms
  startedAt = performance.now()
  timer = setTimeout(() => (isActive.value = false), ms)
  const total = Number(props.timeout)
  const tick = () => {
    remaining.value = Math.max(0, ((left - (performance.now() - startedAt)) / total) * 100)
    if (isActive.value) frame = requestAnimationFrame(tick)
  }
  if (props.timer) frame = requestAnimationFrame(tick)
}
function stop() {
  clearTimeout(timer)
  cancelAnimationFrame(frame)
}
function pause() {
  if (!timer) return
  stop()
  left -= performance.now() - startedAt
}
function resume() {
  if (isActive.value && Number(props.timeout) >= 0) start(Math.max(left, 600))
}
watch([isActive, () => props.timeout], () => {
  remaining.value = 100
  if (isActive.value) start()
  else stop()
}, { immediate: true })
onBeforeUnmount(stop)

const colorAttrs = useColor(() => props.color)
const loc = computed(() => {
  const parts = props.location.split(' ')
  const vertical = parts.includes('top') ? 'top' : 'bottom'
  const horizontal = parts.find((p) => ['left', 'right', 'start', 'end'].includes(p))
  return { vertical, horizontal: horizontal === 'start' ? 'left' : horizontal === 'end' ? 'right' : horizontal ?? 'center' }
})
</script>

<template>
  <slot name="activator" :is-active="isActive" :props="{ onClick: () => (isActive = true) }" />
  <Teleport to="body" :disabled="contained">
    <div
      class="au-snackbar"
      :class="[`au-snackbar--${loc.vertical}`, `au-snackbar--${loc.horizontal}`, { 'au-snackbar--contained': contained }]"
      :style="{ zIndex }"
    >
      <Transition name="au-snackbar">
        <div
          v-if="isActive"
          class="au-snackbar__wrapper"
          :class="[`au-snackbar__wrapper--${variant}`, color ? colorAttrs.class : null, { 'au-snackbar__wrapper--vertical': vertical, 'au-snackbar__wrapper--multi-line': multiLine }]"
          :style="color ? colorAttrs.style : undefined"
          role="status"
          aria-live="polite"
          @mouseenter="pause"
          @mouseleave="resume"
          @focusin="pause"
          @focusout="resume"
        >
          <slot name="prepend"><AuIcon v-if="prependIcon" :name="prependIcon" class="au-snackbar__icon" /></slot>
          <div class="au-snackbar__content">
            <strong v-if="title" class="au-snackbar__title">{{ title }}</strong>
            <span><slot name="text"><slot>{{ text }}</slot></slot></span>
          </div>
          <div v-if="$slots.actions || closable" class="au-snackbar__actions">
            <slot name="actions" :is-active="isActive" :close="() => (isActive = false)" />
            <button v-if="closable" type="button" class="au-snackbar__x" aria-label="Cerrar" @click="isActive = false"><AuIcon name="close" :size="14" /></button>
          </div>
          <AuProgress v-if="timer" class="au-snackbar__timer" size="sm" :model-value="remaining" :color="typeof timer === 'string' ? timer : color" />
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style>
.au-snackbar { position: fixed; inset: 0; display: flex; padding: 16px; pointer-events: none; }
.au-snackbar--contained { position: absolute; }
.au-snackbar--top { align-items: flex-start; }
.au-snackbar--bottom { align-items: flex-end; }
.au-snackbar--left { justify-content: flex-start; }
.au-snackbar--center { justify-content: center; }
.au-snackbar--right { justify-content: flex-end; }
.au-snackbar__wrapper {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 300px;
  max-width: min(560px, 100%);
  min-height: 44px;
  padding: 8px 8px 8px 14px;
  overflow: hidden;
  border: 1px solid transparent;
  border-radius: var(--au-radius-lg);
  background: var(--au-text);
  color: var(--au-bg-canvas);
  pointer-events: auto;
}
.au-snackbar__wrapper--elevated { box-shadow: var(--au-shadow-dialog); }
.au-snackbar__wrapper.au-color:is(.au-snackbar__wrapper--elevated, .au-snackbar__wrapper--flat) { background: var(--au-c); color: var(--au-c-on); }
.au-snackbar__wrapper--tonal { background: var(--au-c-subtle, var(--au-bg-elevated)); color: var(--au-c-text, var(--au-text)); border-color: var(--au-c-border, var(--au-border-strong)); }
.au-snackbar__wrapper--outlined { background: var(--au-bg-elevated); color: var(--au-c-text, var(--au-text)); border-color: var(--au-c-border, var(--au-border-control)); }
.au-snackbar__wrapper--multi-line { min-height: 68px; }
.au-snackbar__wrapper--vertical { flex-direction: column; align-items: stretch; }
.au-snackbar__wrapper--vertical .au-snackbar__actions { justify-content: flex-end; }
.au-snackbar__content { flex: 1; display: flex; flex-direction: column; gap: 2px; }
.au-snackbar__title { font-weight: var(--au-weight-semibold); }
.au-snackbar__actions { display: flex; align-items: center; gap: 4px; }
.au-snackbar__actions .au-button--text { color: inherit; }
.au-snackbar__x { display: grid; place-items: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: var(--au-radius-md); background: none; color: inherit; opacity: 0.75; cursor: pointer; }
.au-snackbar__x:hover { opacity: 1; background: rgb(127 127 127 / 0.2); }
.au-snackbar__icon { color: inherit; }
.au-snackbar__timer { position: absolute; left: 0; right: 0; bottom: 0; }
.au-snackbar-enter-active { transition: opacity var(--au-duration-slow) var(--au-ease-out), transform var(--au-duration-slower) var(--au-ease-spring); }
.au-snackbar-leave-active { transition: opacity var(--au-duration-fast) var(--au-ease-in), transform var(--au-duration-fast) var(--au-ease-in); }
.au-snackbar-enter-from { opacity: 0; transform: translateY(12px) scale(0.96); }
.au-snackbar--top .au-snackbar-enter-from { transform: translateY(-12px) scale(0.96); }
.au-snackbar-leave-to { opacity: 0; transform: scale(0.96); }
</style>
