<script setup lang="ts">
import { computed } from 'vue'
import AuButton from './AuButton.vue'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import type { AuColor, AuVariant } from './color'
import { useColorValue } from './color'
import { toUnit, type AuRounded } from './util'

/**
 * Botón solo con icono, con estado activo opcional (favorito, silenciar, fijar…).
 *
 * - `v-model:active` lo hace conmutable; activo usa `active-icon`, `active-color` y `active-variant`.
 * - `size`: `xs`, `sm`, `md` (28px), `lg`, `xl` o px; `icon-size` e `icon-color` cambian el icono.
 * - `rotate` gira el icono (grados, o `true` = 180°, con animación).
 * - `readonly` no conmuta; `loading` y `disabled` como en AuButton. Pon `aria-label` (o `text`).
 *
 * @example
 * <AuIconBtn v-model:active="fav" icon="star" active-color="warning" aria-label="Favorito" />
 * <AuIconBtn icon="chevron-down" :rotate="abierto" variant="text" aria-label="Desplegar" />
 */
const props = withDefaults(
  defineProps<{
    icon?: IconName
    activeIcon?: IconName
    color?: AuColor
    activeColor?: AuColor
    variant?: AuVariant
    activeVariant?: AuVariant
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number | string
    iconSize?: number
    iconColor?: AuColor
    rotate?: boolean | number | string
    rounded?: AuRounded
    /** Texto accesible (y tooltip nativo). */
    text?: string
    loading?: boolean
    disabled?: boolean
    readonly?: boolean
  }>(),
  { variant: 'text', size: 'md', rounded: 'full' },
)
const active = defineModel<boolean | undefined>('active', { default: undefined })
const emit = defineEmits<{ click: [e: MouseEvent] }>()
const toCss = useColorValue()

const PX: Record<string, number> = { xs: 20, sm: 24, md: 28, lg: 32, xl: 40 }
const px = computed(() => (typeof props.size === 'string' && props.size in PX ? PX[props.size]! : Number(props.size) || 28))
const isActive = computed(() => !!active.value)
const btnSize = computed(() => (px.value <= 24 ? 'sm' : px.value >= 32 ? 'lg' : 'md'))
const iconPx = computed(() => props.iconSize ?? Math.round(px.value * 0.57))
const angle = computed(() => (props.rotate === true ? 180 : props.rotate === false || props.rotate == null ? 0 : Number(props.rotate) || 0))

function onClick(e: MouseEvent) {
  emit('click', e)
  if (props.readonly || props.disabled || props.loading) return
  if (active.value !== undefined) active.value = !active.value
}
</script>

<template>
  <AuButton
    class="au-icon-btn"
    icon-only
    :size="btnSize"
    :color="isActive ? activeColor ?? color : color"
    :variant="isActive ? activeVariant ?? (activeColor ? 'tonal' : variant) : variant"
    :selected="active !== undefined ? isActive : undefined"
    :rounded="rounded"
    :loading="loading"
    :disabled="disabled"
    :aria-label="$attrs['aria-label'] as string ?? text"
    :title="text"
    :style="{ '--_h': toUnit(px) }"
    @click="onClick"
  >
    <template #prepend>
      <slot :active="isActive">
        <AuIcon
          v-if="icon || activeIcon"
          :name="(isActive && activeIcon) || icon || activeIcon!"
          :size="iconPx"
          class="au-icon-btn__icon"
          :style="{ transform: angle ? `rotate(${angle}deg)` : undefined, color: toCss(iconColor) }"
        />
      </slot>
    </template>
  </AuButton>
</template>

<style>
.au-icon-btn .au-icon-btn__icon { transition: transform var(--au-duration) var(--au-ease); }
</style>
