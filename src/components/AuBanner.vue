<script setup lang="ts">
import { computed } from 'vue'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import { useColor, useColorValue, type AuColor, type AuVariant } from './color'
import { collapseHooks } from './transitions'
import { useLocale } from './locale'
import { elevationShadow, roundedValue, useDimensions, type AuRounded, type DimensionProps } from './util'

/**
 * Aviso en línea. `type` pone color e icono (info, success, warning, error); `color` los cambia.
 *
 * - `variant`: tonal (por defecto), flat, elevated, outlined, text o plain.
 * - `border` (`true`, `start`, `end`, `top`, `bottom`) pinta una franja del color; `border-color` la cambia.
 * - `prominent` agranda el icono y centra el contenido; `density` compacta o airea.
 * - `closable` (o `dismissible`) añade la X. Al cerrar se pliega con una animación;
 *   `v-model` refleja si está visible y `@dismiss` llega cuando ya terminó de cerrarse.
 *
 * Slots: `prepend`, `title`, `text` (o `default`), `append`, `actions`, `close`.
 *
 * @example
 * <AuBanner type="warning" title="Pago pendiente" text="Tu tarjeta caduca este mes." border="start" closable />
 */
export interface BannerProps extends DimensionProps {
  type?: 'info' | 'success' | 'warning' | 'error'
  color?: AuColor
  variant?: AuVariant
  icon?: IconName | false
  title?: string
  /** Texto del aviso (también slot `default` o `text`). */
  text?: string
  /** Franja de color en un borde: `true` es `start`. */
  border?: boolean | 'start' | 'end' | 'top' | 'bottom'
  borderColor?: AuColor
  /** Icono grande y contenido centrado en vertical. */
  prominent?: boolean
  density?: 'default' | 'comfortable' | 'compact'
  elevation?: number | string
  rounded?: AuRounded
  closable?: boolean
  /** Alias de `closable`. */
  dismissible?: boolean
  closeIcon?: IconName
  /** Texto accesible del botón de cerrar. */
  closeLabel?: string
  tag?: string
}
const props = withDefaults(defineProps<BannerProps>(), {
  type: 'info',
  variant: 'tonal',
  icon: undefined,
  border: false,
  density: 'default',
  closeIcon: 'close',
  tag: 'div',
})
const model = defineModel<boolean>({ default: true })
const emit = defineEmits<{ dismiss: []; 'click:close': [e: MouseEvent | undefined] }>()
const { t } = useLocale()

const collapse = collapseHooks('y')
function close(e?: MouseEvent) {
  emit('click:close', e)
  model.value = false
}

const icons = { info: 'info', success: 'success', warning: 'warning', error: 'error' } as const
const iconName = computed(() => (props.icon === false ? undefined : props.icon ?? icons[props.type]))
const colorAttrs = useColor(() => props.color ?? props.type)
const toCss = useColorValue()
const borderSide = computed(() => (props.border === true ? 'start' : props.border || undefined))
const dims = useDimensions(props)
const style = computed(() => [
  colorAttrs.value.style,
  dims.value,
  {
    borderRadius: roundedValue(props.rounded),
    boxShadow: props.variant === 'elevated' && props.elevation == null ? elevationShadow(2) : elevationShadow(props.elevation),
    '--au-banner-border': props.borderColor ? toCss(props.borderColor) : undefined,
  },
])
</script>

<template>
  <Transition v-bind="collapse" @after-leave="emit('dismiss')">
    <component
      :is="tag"
      v-if="model"
      class="au-banner"
      :class="[
        `au-banner--${variant}`,
        `au-banner--density-${density}`,
        colorAttrs.class,
        { 'au-banner--prominent': prominent, [`au-banner--border-${borderSide}`]: borderSide },
      ]"
      :style="style"
      :role="type === 'error' ? 'alert' : 'status'"
    >
      <span v-if="borderSide" class="au-banner__border" aria-hidden="true" />
      <div v-if="$slots.prepend || iconName" class="au-banner__prepend">
        <slot name="prepend"><AuIcon v-if="iconName" :name="iconName" :size="prominent ? 28 : 16" class="au-banner__icon" /></slot>
      </div>
      <div class="au-banner__body">
        <div v-if="title || $slots.title" class="au-banner__title"><slot name="title">{{ title }}</slot></div>
        <div v-if="text || $slots.text || $slots.default" class="au-banner__text"><slot name="text">{{ text }}</slot><slot /></div>
      </div>
      <div v-if="$slots.actions || $slots.append" class="au-banner__actions"><slot name="append" /><slot name="actions" /></div>
      <slot v-if="closable || dismissible" name="close" :dismiss="close" :close="close">
        <button type="button" class="au-banner__x" :aria-label="closeLabel ?? t('close')" @click="close">
          <AuIcon :name="closeIcon" :size="14" />
        </button>
      </slot>
    </component>
  </Transition>
</template>

<style>
.au-banner {
  --_pad-y: 10px;
  --_pad-x: 12px;
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: var(--_pad-y) var(--_pad-x);
  border: 1px solid transparent;
  border-radius: var(--au-radius-lg);
  overflow: hidden;
}
.au-banner--density-comfortable { --_pad-y: 8px; --_pad-x: 10px; }
.au-banner--density-compact { --_pad-y: 4px; --_pad-x: 8px; gap: 6px; }

.au-banner--tonal { background: var(--au-c-subtle); border-color: var(--au-c-border); }
.au-banner--outlined { background: transparent; border-color: var(--au-c-border); }
.au-banner--flat, .au-banner--elevated { background: var(--au-c); border-color: transparent; color: var(--au-c-on); }
.au-banner--text { background: transparent; color: var(--au-c-text); padding-left: 0; padding-right: 0; }
.au-banner--plain { background: transparent; color: var(--au-c-text); opacity: 0.8; }
.au-banner.au-color--neutral:is(.au-banner--flat, .au-banner--elevated) { background: var(--au-bg-elevated); border-color: var(--au-border-strong); color: var(--au-text); }
:is(.au-banner--flat, .au-banner--elevated):not(.au-color--neutral) :is(.au-banner__icon, .au-banner__x, .au-banner__actions a) { color: inherit; }

.au-banner__border { position: absolute; background: var(--au-banner-border, var(--au-c)); }
.au-banner--border-start .au-banner__border { inset: 0 auto 0 0; width: 4px; }
.au-banner--border-end .au-banner__border { inset: 0 0 0 auto; width: 4px; }
.au-banner--border-top .au-banner__border { inset: 0 0 auto 0; height: 4px; }
.au-banner--border-bottom .au-banner__border { inset: auto 0 0 0; height: 4px; }
.au-banner--border-start { padding-left: calc(var(--_pad-x) + 4px); }
.au-banner--border-end { padding-right: calc(var(--_pad-x) + 4px); }
.au-banner--border-top { padding-top: calc(var(--_pad-y) + 4px); }
.au-banner--border-bottom { padding-bottom: calc(var(--_pad-y) + 4px); }
[dir='rtl'] .au-banner--border-start .au-banner__border { inset: 0 0 0 auto; }
[dir='rtl'] .au-banner--border-end .au-banner__border { inset: 0 auto 0 0; }

.au-banner__prepend { display: flex; padding-top: 2px; }
.au-banner__icon { color: var(--au-c); }
.au-banner--text .au-banner__icon, .au-banner--plain .au-banner__icon { color: inherit; }
.au-banner__body { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; gap: 2px 6px; padding-top: 1px; }
.au-banner__title { font-weight: var(--au-weight-semibold); }
.au-banner__actions { display: flex; align-items: center; gap: 12px; padding-top: 1px; }
.au-banner__actions a { color: var(--au-text-link); text-decoration: none; cursor: pointer; }
.au-banner__actions a:hover { text-decoration: underline; }

.au-banner--prominent { align-items: center; }
.au-banner--prominent .au-banner__prepend { padding: 0 4px; }
.au-banner--prominent .au-banner__body { flex-direction: column; }
.au-banner--prominent .au-banner__title { font-size: var(--au-text-lg); }

.au-banner__x {
  display: grid;
  place-items: center;
  flex: none;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: var(--au-radius-sm);
  background: none;
  color: var(--au-icon);
  cursor: pointer;
}
.au-banner__x:hover { background: var(--au-c-subtle-hover); }
.au-banner--flat:not(.au-color--neutral) .au-banner__x:hover { background: rgb(255 255 255 / 0.16); }
</style>
