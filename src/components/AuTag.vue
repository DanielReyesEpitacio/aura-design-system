<script setup lang="ts">
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import { collapseHooks } from './transitions'

/**
 * Etiqueta (chip) para filtros activos, categorías o valores. Puede ser seleccionable o eliminable.
 * Con `closable` (o `removable`) sale una X: el chip se encoge al cerrarse, `v-model` pasa a `false`
 * y `@remove` llega cuando terminó la animación (ahí ya puedes quitarlo de tu lista).
 */
withDefaults(
  defineProps<{
    icon?: IconName
    closable?: boolean
    /** Alias de `closable`. */
    removable?: boolean
    selected?: boolean
    clickable?: boolean
    color?: string
    dot?: string
  }>(),
  {},
)
const model = defineModel<boolean>({ default: true })
const emit = defineEmits<{ remove: []; click: []; 'click:close': [e: MouseEvent] }>()

const collapse = collapseHooks('x')
function close(e: MouseEvent) {
  emit('click:close', e)
  model.value = false
}
</script>

<template>
  <Transition v-bind="collapse" @after-leave="emit('remove')">
  <component
    :is="clickable ? 'button' : 'span'"
    v-if="model"
    :type="clickable ? 'button' : undefined"
    class="au-tag"
    :class="{ 'au-tag--clickable': clickable }"
    :data-selected="selected || undefined"
    :aria-pressed="clickable ? !!selected : undefined"
    @click="emit('click')"
  >
    <slot v-if="selected && $slots.filter" name="filter" />
    <slot name="prepend">
      <span v-if="dot" class="au-tag__dot" :style="{ background: dot }" />
      <AuIcon v-if="icon" :name="icon" :size="14" class="au-tag__icon" />
    </slot>
    <slot />
    <slot name="append" />
    <span v-if="closable || removable" class="au-tag__x" role="button" aria-label="Quitar" @click.stop="close">
      <slot name="close"><AuIcon name="close" :size="12" /></slot>
    </span>
  </component>
  </Transition>
</template>

<style>
.au-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--au-border-control);
  border-radius: var(--au-radius-full);
  background: var(--au-bg-canvas);
  color: var(--au-text);
  font-size: var(--au-text-sm);
  white-space: nowrap;
}
.au-tag--clickable { cursor: pointer; }
.au-tag--clickable:hover { background: var(--au-bg-hover); }
.au-tag[data-selected] { border-color: var(--au-accent); background: var(--au-accent-subtle); color: var(--au-text-link); }
.au-tag:focus-visible { outline: 2px solid var(--au-focus); outline-offset: 1px; }
.au-tag__dot { width: 8px; height: 8px; border-radius: 50%; }
.au-tag__icon { color: var(--au-icon); }
.au-tag__x { display: grid; place-items: center; width: 16px; height: 16px; margin-right: -4px; border-radius: 50%; color: var(--au-icon); cursor: pointer; }
.au-tag__x:hover { background: var(--au-bg-pressed); }
</style>
