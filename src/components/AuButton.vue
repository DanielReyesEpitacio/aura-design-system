<script setup lang="ts">
import { computed, inject } from 'vue'
import { ButtonRoot } from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import { useColor, type AuColor, type AuVariant } from './color'
import { useGroupItem } from './group'
import { AuButtonDefaultsKey, AuButtonToggleKey, AuBottomNavigationKey } from './groups'
import { roundedValue, type AuRounded } from './util'
import { useExplicitProps } from './defaults'

/**
 * Botón de Aura Design System. `color` dice de qué color es y `variant` cómo se pinta:
 *
 * - color: `primary` (acción principal), `error` (destructiva), `success`, `info`, `warning`,
 *   `neutral` (por defecto) o cualquier color CSS.
 * - variant: `flat` (relleno, por defecto), `elevated` (relleno con sombra), `tonal` (fondo suave),
 *   `outlined` (borde), `text` (sin fondo hasta el hover: barras de herramientas), `plain` (atenuado).
 *
 * Dentro de `AuButtonGroup` o `AuBottomNavigation` hereda su color, variante y tamaño,
 * y con `value` participa en la selección del grupo.
 */
const props = withDefaults(
  defineProps<{
    /** Color: uno del tema (`primary`, `error`…) o cualquier color CSS. Por defecto `neutral`. */
    color?: AuColor
    /** Cómo se pinta. Por defecto `flat`. */
    variant?: AuVariant
    /** Alto: `sm` 24px, `md` 28px, `lg` 32px. */
    size?: 'sm' | 'md' | 'lg'
    /** Texto del botón (también slot `default`). */
    text?: string | number
    /** Icono al principio. */
    icon?: IconName
    /** Alias de `icon`. */
    prependIcon?: IconName
    /** Icono al final (el de `icon` va al principio). */
    appendIcon?: IconName
    /** Botón cuadrado sólo con icono. */
    iconOnly?: boolean
    /** Muestra un indicador de carga y bloquea el botón. */
    loading?: boolean
    disabled?: boolean
    /** Estado pulsado / activo (barras de herramientas, conmutadores). */
    selected?: boolean
    /** Alias de `selected`. */
    active?: boolean
    /** Ocupa todo el ancho disponible. */
    block?: boolean
    /** Icono encima del texto (navegación inferior). */
    stacked?: boolean
    /** Radio: `sm`, `md`, `lg`, `xl`, `full` o px; `0` para esquinas rectas. */
    rounded?: AuRounded
    /** Valor dentro de un `AuButtonGroup` con `v-model` o de `AuBottomNavigation`. */
    value?: unknown
    /** `submit` envía y `reset` limpia el `<form>`/`<AuForm>` que lo contiene. */
    type?: 'button' | 'submit' | 'reset'
  }>(),
  { selected: undefined, active: undefined },
)
const defaults = inject(AuButtonDefaultsKey, null)
const groupItem =
  useGroupItem(AuButtonToggleKey, { value: () => props.value, disabled: () => props.disabled }) ??
  useGroupItem(AuBottomNavigationKey, { value: () => props.value, disabled: () => props.disabled })

// Lo escrito en la plantilla gana; si no, el grupo (AuButtonGroup…) y después los defaults globales.
const explicit = useExplicitProps()
const color = computed(() => (explicit('color') ? props.color : defaults?.color.value ?? props.color) ?? 'neutral')
const variant = computed(() => (explicit('variant') ? props.variant : defaults?.variant.value ?? props.variant) ?? 'flat')
const size = computed(() => (explicit('size') ? props.size : defaults?.size.value ?? props.size) ?? 'md')
const isSelected = computed(() => props.selected ?? props.active ?? groupItem?.isSelected.value ?? false)
const colorAttrs = useColor(() => color.value)
const leadIcon = computed(() => props.icon ?? props.prependIcon)

// ButtonRoot siempre pinta type="button"; submit/reset se reenvían al formulario.
function onClick(e: MouseEvent) {
  groupItem?.toggle()
  if (!props.type || props.type === 'button' || props.disabled || props.loading) return
  const form = (e.currentTarget as HTMLElement).closest('form')
  if (!form) return
  if (props.type === 'submit') form.requestSubmit()
  else form.reset()
}
</script>

<template>
  <ButtonRoot
    class="au-button"
    :class="[
      `au-button--${variant}`,
      `au-button--${size}`,
      colorAttrs.class,
      isSelected && groupItem?.selectedClass.value,
      { 'au-button--icon-only': iconOnly, 'au-button--block': block, 'au-button--stacked': stacked },
    ]"
    :style="[colorAttrs.style, { borderRadius: roundedValue(rounded) }]"
    :loading="loading"
    :disabled="disabled || groupItem?.disabled.value"
    :data-active="isSelected || undefined"
    :aria-pressed="groupItem || selected !== undefined || active !== undefined ? isSelected : undefined"
    @click="onClick"
  >
    <template #default="{ isLoading }">
      <slot v-if="isLoading" name="loader"><span class="au-button__spinner" aria-hidden="true" /></slot>
      <slot v-else name="prepend"><AuIcon v-if="leadIcon" :name="leadIcon" /></slot>
      <span v-if="!iconOnly && ($slots.default || text != null)" class="au-button__label"><slot>{{ text }}</slot></span>
      <slot name="append"><AuIcon v-if="appendIcon && !iconOnly" :name="appendIcon" /></slot>
    </template>
  </ButtonRoot>
</template>

<style>
.au-button {
  --_h: var(--au-control-md);
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: var(--_h);
  min-width: 72px;
  padding: 0 14px;
  border: 1px solid transparent;
  border-radius: var(--au-radius-button);
  font-size: var(--au-text-md);
  font-weight: var(--au-weight-regular);
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition:
    background-color var(--au-duration) var(--au-ease),
    border-color var(--au-duration) var(--au-ease);
}
.au-button--sm { --_h: var(--au-control-sm); padding: 0 10px; min-width: 56px; font-size: var(--au-text-sm); }
.au-button--lg { --_h: var(--au-control-lg); padding: 0 18px; }

/* flat / elevated: relleno del color */
.au-button--flat, .au-button--elevated { background: var(--au-c); color: var(--au-c-on); }
.au-button--flat:hover, .au-button--elevated:hover { background: var(--au-c-hover); }
.au-button--flat:active, .au-button--elevated:active { background: var(--au-c-pressed); }
.au-button--elevated { box-shadow: 0 1px 2px rgb(0 0 0 / 0.16), 0 1px 3px rgb(0 0 0 / 0.08); }
.au-button--elevated:hover { box-shadow: 0 2px 6px rgb(0 0 0 / 0.18); }
/* neutral con relleno: el botón por defecto del IDE (campo con borde) */
.au-button.au-color--neutral:is(.au-button--flat, .au-button--elevated) { background: var(--au-bg-input); border-color: var(--au-border-control); color: var(--au-text); }
.au-button.au-color--neutral:is(.au-button--flat, .au-button--elevated):hover { border-color: var(--au-border-control-hover); }
.au-button.au-color--neutral:is(.au-button--flat, .au-button--elevated):active { background: var(--au-bg-hover); }

/* tonal: fondo suave del color */
.au-button--tonal { background: var(--au-c-subtle); color: var(--au-c-text); }
.au-button--tonal:hover { background: var(--au-c-subtle-hover); }

/* outlined: solo borde */
.au-button--outlined { background: transparent; border-color: var(--au-c-border); color: var(--au-c-text); }
.au-button--outlined:hover { background: var(--au-c-subtle); }

/* text y plain: sin fondo (barras de herramientas) */
.au-button--text, .au-button--plain { background: transparent; color: var(--au-c-text); min-width: 0; padding: 0 8px; }
.au-button--text:hover { background: var(--au-c-subtle); }
.au-button--text:active, .au-button--text[data-active] { background: var(--au-c-subtle-hover); }
.au-button--text.au-color--neutral { color: var(--au-icon); }
.au-button--text.au-color--neutral .au-button__label { color: var(--au-text); }
.au-button--plain { opacity: 0.68; }
.au-button--plain:hover { opacity: 1; }
.au-button--outlined[data-active], .au-button--tonal[data-active] { background: var(--au-c-subtle-hover); }

.au-button--block { display: flex; width: 100%; }
.au-button--stacked { flex-direction: column; gap: 2px; height: auto; min-height: 56px; padding: 6px 12px; font-size: var(--au-text-xs); }
.au-button.au-button--icon-only { min-width: 0; width: var(--_h); padding: 0; }

/* foco */
.au-button:focus-visible {
  outline: none;
  border-color: var(--au-focus);
  box-shadow: 0 0 0 1px var(--au-focus), 0 0 0 3px color-mix(in srgb, var(--au-focus) 25%, transparent);
}

/* deshabilitado */
.au-button[data-disabled] { cursor: default; color: var(--au-text-disabled); filter: none; box-shadow: none; opacity: 1; }
.au-button.au-button[data-disabled]:is(.au-button--flat, .au-button--elevated) { background: var(--au-bg-panel); border-color: var(--au-border-strong); }
.au-button.au-button[data-disabled]:is(.au-button--tonal, .au-button--text, .au-button--plain, .au-button--outlined) { background: transparent; }
.au-button.au-button[data-disabled].au-button--outlined { border-color: var(--au-border-strong); }
.au-button.au-button[data-disabled] .au-button__label { color: inherit; }

.au-button[data-loading] { cursor: progress; }

.au-button__spinner {
  width: 14px;
  height: 14px;
  border: 1.5px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: au-spin 700ms linear infinite;
}
@keyframes au-spin { to { transform: rotate(360deg); } }
</style>
