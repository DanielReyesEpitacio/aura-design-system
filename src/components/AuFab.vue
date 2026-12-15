<script setup lang="ts">
import { computed, type CSSProperties } from 'vue'
import AuButton from './AuButton.vue'
import type { IconName } from './icons'
import type { AuColor, AuVariant } from './color'
import { useLayout } from './layout'
import { toUnit } from './util'

/**
 * Botón de acción flotante: la acción principal de la pantalla (crear, redactar, añadir).
 * Con `app` se fija en una esquina de la ventana respetando las barras del layout;
 * con `absolute`, en una esquina de su contenedor. `extended` muestra icono y texto.
 */
const props = withDefaults(
  defineProps<{
    /** Icono del botón. */
    icon?: IconName
    /** Texto (con `extended`, o slot `default`). */
    text?: string
    /** Botón ancho con icono y texto. */
    extended?: boolean
    color?: AuColor
    variant?: AuVariant
    /** `sm` 40px, `md` 56px (por defecto), `lg` 72px. */
    size?: 'sm' | 'md' | 'lg'
    /** Esquina: combina `top`/`bottom` con `start`/`end`/`left`/`right`/`center`. */
    location?: string
    /** Fijo en la ventana, dentro del hueco que deja el layout de `AuApp`. */
    app?: boolean
    /** Fijo en su contenedor posicionado. */
    absolute?: boolean
    /** Distancia al borde en px. */
    offset?: number | string
    /** Alias de `disabled` del botón. */
    disabled?: boolean
    loading?: boolean
  }>(),
  { color: 'primary', variant: 'elevated', size: 'md', location: 'bottom end', offset: 16 },
)
/** Visible: se oculta con una animación de escala. */
const isActive = defineModel<boolean>({ default: true })
const emit = defineEmits<{ click: [e: MouseEvent] }>()

const layout = useLayout()
const style = computed<CSSProperties>(() => {
  if (!props.app && !props.absolute) return {}
  const parts = props.location.split(' ')
  const pad = layout?.padding.value
  const off = Number(props.offset)
  const s: CSSProperties = { position: props.app ? 'fixed' : 'absolute', zIndex: 'calc(var(--au-z-sticky) + 20)' }
  const v = parts.includes('top') ? 'top' : 'bottom'
  s[v] = toUnit(off + (props.app ? pad?.[v] ?? 0 : 0))
  const h = parts.find((p) => ['start', 'end', 'left', 'right', 'center'].includes(p)) ?? 'end'
  if (h === 'center') {
    s.left = '50%'
    s.transform = 'translateX(-50%)'
  } else {
    const side = h === 'start' || h === 'left' ? 'left' : 'right'
    s[side] = toUnit(off + (props.app ? pad?.[side] ?? 0 : 0))
  }
  return s
})
</script>

<template>
  <div class="au-fab" :class="[`au-fab--${size}`, { 'au-fab--extended': extended }]" :style="style">
    <Transition name="au-fab">
      <AuButton
        v-if="isActive"
        class="au-fab__button"
        :color="color"
        :variant="variant"
        :icon="icon"
        :icon-only="!extended"
        :disabled="disabled"
        :loading="loading"
        :aria-label="!extended ? text : undefined"
        @click="emit('click', $event)"
      >
        <slot>{{ extended ? text : undefined }}</slot>
      </AuButton>
    </Transition>
  </div>
</template>

<style>
.au-fab { display: inline-flex; }
.au-fab__button.au-button { --_h: 56px; border-radius: var(--au-radius-xl); font-weight: var(--au-weight-medium); }
.au-fab--sm .au-fab__button.au-button { --_h: 40px; border-radius: var(--au-radius-lg); }
.au-fab--lg .au-fab__button.au-button { --_h: 72px; border-radius: 20px; }
.au-fab__button .au-icon { width: 20px; height: 20px; }
.au-fab--lg .au-fab__button .au-icon { width: 28px; height: 28px; }
.au-fab--extended .au-fab__button.au-button { padding: 0 20px 0 16px; }
.au-fab-enter-active { transition: transform var(--au-duration-slow) var(--au-ease-spring), opacity var(--au-duration-medium) var(--au-ease-out); }
.au-fab-leave-active { transition: transform var(--au-duration-fast) var(--au-ease-in), opacity var(--au-duration-fast) var(--au-ease-in); }
.au-fab-enter-from, .au-fab-leave-to { transform: scale(0.4); opacity: 0; }
</style>
