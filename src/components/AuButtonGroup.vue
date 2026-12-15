<script setup lang="ts">
import { computed, getCurrentInstance, provide } from 'vue'
import type { AuColor, AuVariant } from './color'
import { createGroup, type GroupProps } from './group'
import { AuButtonDefaultsKey, AuButtonToggleKey } from './groups'
import { elevationShadow, roundedValue, type AuRounded } from './util'

/**
 * Botones unidos en una sola pieza (barra de acciones, alineación, zoom).
 * Pasa `color`, `variant` y `size` a todos sus `AuButton`.
 * Con `v-model` se convierte en un conmutador: el botón con ese `value` queda pulsado
 * (`multiple` para varios). Para opciones exclusivas con aspecto de segmento, `AuSegmented`.
 */
const props = withDefaults(
  defineProps<GroupProps & {
    /** Color de los botones. */
    color?: AuColor
    /** Variante de los botones. Por defecto `outlined`. */
    variant?: AuVariant
    /** Tamaño de los botones. */
    size?: 'sm' | 'md' | 'lg'
    /** Línea separadora entre botones. */
    divided?: boolean
    /** Borde alrededor del grupo. */
    border?: boolean
    rounded?: AuRounded
    elevation?: number | string
    /** Columna en vez de fila. */
    direction?: 'horizontal' | 'vertical'
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { variant: 'outlined', direction: 'horizontal', tag: 'div' },
)
const model = defineModel<unknown>()
const group = createGroup(props, model, AuButtonToggleKey)
// Sin v-model es sólo una agrupación visual: los botones no se quedan pulsados.
const vnodeProps = getCurrentInstance()?.vnode.props ?? {}
const isToggle = 'modelValue' in vnodeProps || 'onUpdate:modelValue' in vnodeProps
if (!isToggle) provide(AuButtonToggleKey, null as never)
provide(AuButtonDefaultsKey, {
  color: computed(() => props.color),
  variant: computed(() => props.variant),
  size: computed(() => props.size),
  group: isToggle ? group : undefined,
})
</script>

<template>
  <component
    :is="tag"
    class="au-button-group"
    :class="[`au-button-group--${direction}`, { 'au-button-group--divided': divided, 'au-button-group--border': border }]"
    :style="{ borderRadius: roundedValue(rounded), boxShadow: elevationShadow(elevation) }"
    role="group"
  >
    <slot :is-selected="group.isSelected" :select="group.select" :next="group.next" :prev="group.prev" />
  </component>
</template>

<style>
.au-button-group { display: inline-flex; max-width: 100%; border-radius: var(--au-radius-button); }
.au-button-group--vertical { flex-direction: column; }
.au-button-group--border { border: 1px solid var(--au-border-control); }
.au-button-group > .au-button { border-radius: 0; }
.au-button-group--horizontal > .au-button:first-child { border-top-left-radius: inherit; border-bottom-left-radius: inherit; }
.au-button-group--horizontal > .au-button:last-child { border-top-right-radius: inherit; border-bottom-right-radius: inherit; }
.au-button-group--horizontal > .au-button + .au-button { margin-left: -1px; }
.au-button-group--vertical > .au-button:first-child { border-top-left-radius: inherit; border-top-right-radius: inherit; }
.au-button-group--vertical > .au-button:last-child { border-bottom-left-radius: inherit; border-bottom-right-radius: inherit; }
.au-button-group--vertical > .au-button + .au-button { margin-top: -1px; }
.au-button-group > .au-button:focus-visible,
.au-button-group > .au-button:hover { z-index: 1; }
.au-button-group--divided.au-button-group--horizontal > .au-button + .au-button { border-left: 1px solid var(--au-border-control); margin-left: 0; }
.au-button-group--divided.au-button-group--vertical > .au-button + .au-button { border-top: 1px solid var(--au-border-control); margin-top: 0; }
.au-button-group--border > .au-button { border-color: transparent; }
</style>
