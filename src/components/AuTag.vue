<script setup lang="ts">
import { useExplicitProps } from './defaults'
import { useColorValue } from './color'
import { computed, inject } from 'vue'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'
import { collapseHooks } from './transitions'
import { useGroupItem } from './group'
import { AuTagDefaultsKey, AuTagGroupKey } from './groups'

/**
 * Etiqueta (chip) para filtros activos, categorías o valores. Puede ser seleccionable o eliminable.
 * Con `closable` (o `removable`) sale una X: el chip se encoge al cerrarse, `v-model` pasa a `false`
 * y `@remove` llega cuando terminó la animación (ahí ya puedes quitarlo de tu lista).
 *
 * Dentro de `AuTagGroup` es seleccionable: su `value` entra o sale del `v-model` del grupo.
 */
const props = withDefaults(
  defineProps<{
    /** Texto (también slot `default`). */
    text?: string | number
    /** Icono al principio. */
    icon?: IconName
    /** Muestra la X para cerrarlo. */
    closable?: boolean
    /** Alias de `closable`. */
    removable?: boolean
    /** Marcado como elegido. Dentro de `AuTagGroup` lo decide el grupo. */
    selected?: boolean
    /** Se puede pulsar (botón). */
    clickable?: boolean
    /** Muestra una marca de verificación al estar elegido. */
    filter?: boolean
    /** Color del borde y fondo al estar elegido. */
    color?: string
    /** Punto de color delante del texto. */
    dot?: string
    /** Valor dentro de un `AuTagGroup`. Por defecto, su posición. */
    value?: unknown
    disabled?: boolean
  }>(),
  { selected: undefined, filter: undefined },
)
const model = defineModel<boolean>({ default: true })
const emit = defineEmits<{
  /** Terminó la animación de cierre. */
  remove: []
  /** Pulsación del tag. */
  click: []
  /** Pulsación de la X. */
  'click:close': [e: MouseEvent]
}>()

const defaults = inject(AuTagDefaultsKey, null)
const groupItem = useGroupItem(AuTagGroupKey, { value: () => props.value, disabled: () => props.disabled })
const isSelected = computed(() => props.selected ?? groupItem?.isSelected.value ?? false)
const isClickable = computed(() => props.clickable || !!groupItem)
const explicit = useExplicitProps()
const showFilter = computed(() => ((explicit('filter') ? props.filter : defaults?.filter.value ?? props.filter) ?? false) && isSelected.value)
const tint = computed(() => toCss(explicit('color') ? props.color : defaults?.color.value ?? props.color))

function onClick() {
  if (props.disabled) return
  groupItem?.toggle()
  emit('click')
}

const collapse = collapseHooks('x')
function close(e: MouseEvent) {
  emit('click:close', e)
  model.value = false
}

/** Colores del tema (`secondary`, `brand`…) o CSS. */
const toCss = useColorValue()
</script>

<template>
  <Transition v-bind="collapse" @after-leave="emit('remove')">
  <component
    :is="isClickable ? 'button' : 'span'"
    v-if="model"
    :type="isClickable ? 'button' : undefined"
    class="au-tag"
    :class="[{ 'au-tag--clickable': isClickable, 'au-tag--disabled': disabled }, isSelected && groupItem?.selectedClass.value]"
    :style="tint ? { '--_tint': tint } : undefined"
    :disabled="isClickable && disabled ? true : undefined"
    :data-selected="isSelected || undefined"
    :aria-pressed="isClickable ? isSelected : undefined"
    @click="onClick"
  >
    <slot v-if="showFilter" name="filter"><AuIcon name="check" :size="14" class="au-tag__filter" /></slot>
    <slot name="prepend">
      <span v-if="dot" class="au-tag__dot" :style="{ background: dot }" />
      <AuIcon v-if="icon" :name="icon" :size="14" class="au-tag__icon" />
    </slot>
    <slot>{{ text }}</slot>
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
.au-tag--disabled { color: var(--au-text-disabled); cursor: default; pointer-events: none; }
.au-tag[data-selected] { border-color: var(--_tint, var(--au-accent)); background: color-mix(in srgb, var(--_tint, var(--au-accent)) 12%, transparent); color: var(--_tint, var(--au-text-link)); }
.au-tag:focus-visible { outline: 2px solid var(--au-focus); outline-offset: 1px; }
.au-tag__dot { width: 8px; height: 8px; border-radius: 50%; }
.au-tag__icon { color: var(--au-icon); }
.au-tag__filter { margin-left: -2px; }
.au-tag__x { display: grid; place-items: center; width: 16px; height: 16px; margin-right: -4px; border-radius: 50%; color: var(--au-icon); cursor: pointer; }
.au-tag__x:hover { background: var(--au-bg-pressed); }
</style>
