<script setup lang="ts">
import { useColorValue } from './color'
import { computed, provide, type CSSProperties } from 'vue'
import type { AuColor } from './color'
import { createGroup, type GroupProps } from './group'
import { AuBottomNavigationKey, AuButtonDefaultsKey } from './groups'
import { useLayoutItem } from './layout'
import { elevationShadow, toUnit } from './util'

/**
 * Barra de navegación inferior para móvil: de 3 a 5 `AuButton` con icono y texto.
 * El `v-model` es el `value` del botón activo. Dentro de `AuApp` ocupa el borde inferior
 * y `AuMain` le deja hueco; con `v-model:active="false"` se esconde deslizándose.
 */
const props = withDefaults(
  defineProps<GroupProps & {
    /** Color del botón activo. */
    color?: AuColor
    /** Fondo de la barra. */
    bgColor?: string
    /** Los botones se reparten todo el ancho. */
    grow?: boolean
    /** Alto en px. */
    height?: number | string
    /** `shift`: sólo el botón activo muestra su texto. */
    mode?: 'shift'
    /** Borde superior. */
    border?: boolean
    elevation?: number | string
    /** Orden dentro del layout. */
    order?: number | string
    /** Posición absoluta en vez de fija. */
    absolute?: boolean
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { height: 56, mandatory: true, border: true, tag: 'nav' },
)
const model = defineModel<unknown>()
/** Visible (se desliza hacia abajo al ocultarse). */
const active = defineModel<boolean>('active', { default: true })

const group = createGroup(props, model, AuBottomNavigationKey)
provide(AuButtonDefaultsKey, {
  color: computed(() => props.color ?? 'primary'),
  variant: computed(() => 'text' as const),
  size: computed(() => undefined),
  group,
})

const size = computed(() => Number(props.height))
const item = useLayoutItem({ position: 'bottom', size, active, order: () => props.order, absolute: () => props.absolute })
const style = computed<CSSProperties>(() => ({
  ...(item?.styles.value ?? {}),
  height: toUnit(size.value),
  background: toCss(props.bgColor),
  boxShadow: elevationShadow(props.elevation),
  transform: active.value ? undefined : 'translateY(110%)',
}))

/** Colores del tema (`secondary`, `brand`…) o CSS. */
const toCss = useColorValue()
</script>

<template>
  <component
    :is="tag"
    class="au-bottom-navigation"
    :class="{ 'au-bottom-navigation--grow': grow, 'au-bottom-navigation--shift': mode === 'shift', 'au-bottom-navigation--border': border, 'au-bottom-navigation--app': !!item }"
    :style="style"
  >
    <div class="au-bottom-navigation__content"><slot :is-selected="group.isSelected" :select="group.select" /></div>
  </component>
</template>

<style>
.au-bottom-navigation { display: flex; width: 100%; max-width: 100%; overflow: hidden; background: var(--au-bg-elevated); transition: transform var(--au-duration-slow) var(--au-ease-in-out); }
.au-bottom-navigation:not(.au-bottom-navigation--app) { position: relative; }
.au-bottom-navigation--border { border-top: 1px solid var(--au-border-strong); }
.au-bottom-navigation__content { display: flex; flex: 1; justify-content: center; }
.au-bottom-navigation .au-button { flex-direction: column; gap: 2px; height: 100%; min-width: 80px; max-width: 168px; padding: 0 12px; border-radius: 0; font-size: var(--au-text-xs); }
.au-bottom-navigation .au-button .au-icon { width: 20px; height: 20px; transition: transform var(--au-duration-medium) var(--au-ease); }
.au-bottom-navigation .au-button[data-active] { background: none; }
.au-bottom-navigation .au-button[data-active] .au-icon { transform: translateY(-1px); }
.au-bottom-navigation--grow .au-button { flex: 1 1 0; max-width: none; }
.au-bottom-navigation--shift .au-button:not([data-active]) .au-button__label { display: none; }
</style>
