<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'

/**
 * Botón que despliega varias acciones relacionadas en abanico (normalmente junto a un `AuFab`).
 * Pon el botón principal en el slot `activator` (pásale `props`) y las acciones en `default`.
 * Se cierra al pulsar una acción, fuera o con Esc.
 */
const props = withDefaults(
  defineProps<{
    /** Hacia dónde salen las acciones. */
    location?: 'top' | 'bottom' | 'left' | 'right'
    /** Se abre al pasar el ratón (y no sólo al pulsar). */
    openOnHover?: boolean
    /** No se cierra al pulsar una acción. */
    persistent?: boolean
    /** Separación entre acciones (px). */
    gap?: number
    disabled?: boolean
  }>(),
  { location: 'top', gap: 8 },
)
const isActive = defineModel<boolean>({ default: false })
const root = ref<HTMLElement>()

function onDocClick(e: MouseEvent) {
  if (root.value && !root.value.contains(e.target as Node)) isActive.value = false
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') isActive.value = false
}
watch(isActive, (open) => {
  if (open) {
    document.addEventListener('pointerdown', onDocClick)
    document.addEventListener('keydown', onKey)
  } else {
    document.removeEventListener('pointerdown', onDocClick)
    document.removeEventListener('keydown', onKey)
  }
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocClick)
  document.removeEventListener('keydown', onKey)
})
let hoverTimer: ReturnType<typeof setTimeout> | undefined
function hover(open: boolean) {
  if (!props.openOnHover || props.disabled) return
  clearTimeout(hoverTimer)
  hoverTimer = setTimeout(() => (isActive.value = open), open ? 0 : 200)
}
function onActionsClick(e: MouseEvent) {
  if (!props.persistent && (e.target as HTMLElement).closest('button, a')) isActive.value = false
}
const activatorProps = {
  onClick: () => !props.disabled && (isActive.value = !isActive.value),
  'aria-haspopup': 'menu',
}
</script>

<template>
  <div ref="root" class="au-speed-dial" :class="`au-speed-dial--${location}`" @mouseenter="hover(true)" @mouseleave="hover(false)">
    <slot name="activator" :is-active="isActive" :props="{ ...activatorProps, 'aria-expanded': isActive }" />
    <TransitionGroup name="au-speed-dial" tag="div" class="au-speed-dial__actions" :style="{ gap: `${gap}px` }" role="menu" @click="onActionsClick">
      <div v-if="isActive" key="actions" class="au-speed-dial__list" :style="{ gap: `${gap}px` }"><slot /></div>
    </TransitionGroup>
  </div>
</template>

<style>
.au-speed-dial { position: relative; display: inline-flex; }
.au-speed-dial__actions { position: absolute; display: flex; align-items: center; z-index: 1; }
.au-speed-dial__list { display: flex; align-items: center; }
.au-speed-dial--top .au-speed-dial__actions { bottom: calc(100% + 12px); left: 50%; transform: translateX(-50%); }
.au-speed-dial--top .au-speed-dial__list { flex-direction: column-reverse; }
.au-speed-dial--bottom .au-speed-dial__actions { top: calc(100% + 12px); left: 50%; transform: translateX(-50%); }
.au-speed-dial--bottom .au-speed-dial__list { flex-direction: column; }
.au-speed-dial--left .au-speed-dial__actions { right: calc(100% + 12px); top: 50%; transform: translateY(-50%); }
.au-speed-dial--left .au-speed-dial__list { flex-direction: row-reverse; }
.au-speed-dial--right .au-speed-dial__actions { left: calc(100% + 12px); top: 50%; transform: translateY(-50%); }
.au-speed-dial__list > * { animation: au-speed-dial-in var(--au-duration-medium) var(--au-ease-spring) both; }
.au-speed-dial__list > *:nth-child(2) { animation-delay: 30ms; }
.au-speed-dial__list > *:nth-child(3) { animation-delay: 60ms; }
.au-speed-dial__list > *:nth-child(4) { animation-delay: 90ms; }
.au-speed-dial__list > *:nth-child(n + 5) { animation-delay: 120ms; }
@keyframes au-speed-dial-in { from { opacity: 0; transform: scale(0.5); } }
.au-speed-dial-leave-active { transition: opacity var(--au-duration-fast) var(--au-ease-in); }
.au-speed-dial-leave-to { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .au-speed-dial__list > * { animation: none; } }
</style>
