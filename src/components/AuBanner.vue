<script setup lang="ts">
import { computed } from 'vue'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import { useColor, type AuColor } from './color'
import { collapseHooks } from './transitions'

/**
 * Aviso en línea, como `v-alert`: `type` pone color e icono (info, success, warning, error);
 * `color` lo cambia; `variant`: tonal (por defecto), flat u outlined.
 *
 * `closable` (o `dismissible`) añade la X. Al cerrar se pliega con una animación;
 * `v-model` refleja si está visible y `@dismiss` llega cuando ya terminó de cerrarse.
 */
const props = withDefaults(
  defineProps<{
    type?: 'info' | 'success' | 'warning' | 'error'
    color?: AuColor
    variant?: 'tonal' | 'flat' | 'outlined'
    icon?: IconName | false
    title?: string
    closable?: boolean
    /** Alias de `closable`. */
    dismissible?: boolean
    /** Texto accesible del botón de cerrar. */
    closeLabel?: string
  }>(),
  { type: 'info', variant: 'tonal', icon: undefined, closeLabel: 'Descartar' },
)
const model = defineModel<boolean>({ default: true })
const emit = defineEmits<{ dismiss: []; 'click:close': [e: MouseEvent | undefined] }>()

const collapse = collapseHooks('y')
function close(e?: MouseEvent) {
  emit('click:close', e)
  model.value = false
}

const icons = { info: 'info', success: 'success', warning: 'warning', error: 'error' } as const
const iconName = computed(() => (props.icon === false ? undefined : props.icon ?? icons[props.type]))
const colorAttrs = useColor(() => props.color ?? props.type)
</script>

<template>
  <Transition v-bind="collapse" @after-leave="emit('dismiss')">
  <div v-if="model" class="au-banner" :class="[`au-banner--${variant}`, colorAttrs.class]" :style="colorAttrs.style" :role="type === 'error' ? 'alert' : 'status'">
    <slot name="prepend"><AuIcon v-if="iconName" :name="iconName" class="au-banner__icon" /></slot>
    <div class="au-banner__body">
      <strong v-if="title || $slots.title" class="au-banner__title"><slot name="title">{{ title }}</slot></strong>
      <span><slot name="text"><slot /></slot></span>
    </div>
    <div v-if="$slots.actions || $slots.append" class="au-banner__actions"><slot name="append" /><slot name="actions" /></div>
    <slot v-if="closable || dismissible" name="close" :dismiss="close" :close="close">
      <button type="button" class="au-banner__x" :aria-label="closeLabel" @click="close">
        <AuIcon name="close" :size="14" />
      </button>
    </slot>
  </div>
  </Transition>
</template>

<style>
.au-banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 10px 12px;
  border: 1px solid transparent;
  border-radius: var(--au-radius-lg);
}
.au-banner--tonal { background: var(--au-c-subtle); border-color: var(--au-c-border); }
.au-banner--outlined { background: transparent; border-color: var(--au-c-border); }
.au-banner--flat { background: var(--au-c); border-color: transparent; color: var(--au-c-on); }
.au-banner--flat .au-banner__icon, .au-banner--flat .au-banner__x, .au-banner--flat .au-banner__actions a { color: inherit; }

.au-banner__icon { color: var(--au-c); margin-top: 2px; }
.au-banner__body { flex: 1; display: flex; flex-wrap: wrap; gap: 2px 6px; padding-top: 1px; }
.au-banner__title { font-weight: var(--au-weight-semibold); }
.au-banner__actions { display: flex; gap: 12px; padding-top: 1px; }
.au-banner__actions a { color: var(--au-text-link); text-decoration: none; cursor: pointer; }
.au-banner__actions a:hover { text-decoration: underline; }
.au-banner__x {
  display: grid;
  place-items: center;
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
</style>
