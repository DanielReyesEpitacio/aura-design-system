<script setup lang="ts">
import { computed, inject, provide, shallowRef, useId } from 'vue'
import AuListItem from './AuListItem.vue'
import type { IconName } from './icons'
import { AuListDepthKey, useList } from './list'
import { collapseHooks } from './transitions'

/**
 * Grupo plegable dentro de `AuList`. El slot `activator` recibe `props` que hay que pasar
 * al elemento que abre y cierra el grupo (normalmente un `AuListItem`).
 * Sin slot `activator` se pinta una fila con `title` y `prependIcon`.
 */
const props = withDefaults(
  defineProps<{
    /** Identificador del grupo en `v-model:opened` de la lista. Por defecto, el título. */
    value?: unknown
    title?: string
    prependIcon?: IconName
    /** Icono de plegado al final. */
    appendIcon?: IconName
    /** Icono cuando está cerrado. */
    expandIcon?: IconName
    /** Icono cuando está abierto. */
    collapseIcon?: IconName
    /** Los hijos no se sangran. */
    fluid?: boolean
    /** Color del activador abierto. */
    color?: string
    disabled?: boolean
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { expandIcon: 'chevron-down', collapseIcon: 'chevron-up', tag: 'div' },
)
defineSlots<{
  /** Elemento que abre y cierra el grupo. Pásale `props`. */
  activator?(p: { isOpen: boolean; props: Record<string, unknown> }): unknown
  /** Hijos del grupo. */
  default?(): unknown
}>()

const list = useList()
const depth = inject(AuListDepthKey, 0)
provide(AuListDepthKey, props.fluid ? depth : depth + 1)

const id = useId()
const key = computed(() => props.value ?? props.title ?? id)
const local = shallowRef(false)
const isOpen = computed(() => (list ? list.isOpen(key.value) : local.value))
function toggle(e?: Event) {
  if (props.disabled) return
  if (list) list.open(key.value, !isOpen.value, e)
  else local.value = !local.value
}

const activatorProps = computed(() => ({
  onClick: (e: Event) => toggle(e),
  'aria-expanded': isOpen.value,
  'aria-controls': `${id}-items`,
  disabled: props.disabled,
  color: isOpen.value ? props.color : undefined,
  appendIcon: props.appendIcon ?? (isOpen.value ? props.collapseIcon : props.expandIcon),
}))
const collapse = collapseHooks('y')
</script>

<template>
  <component :is="tag" class="au-list-group" :class="{ 'au-list-group--open': isOpen }">
    <slot name="activator" :is-open="isOpen" :props="activatorProps">
      <AuListItem :title="title" :prepend-icon="prependIcon" v-bind="activatorProps" />
    </slot>
    <Transition v-bind="collapse">
      <div v-show="isOpen" :id="`${id}-items`" class="au-list-group__items" role="group"><slot /></div>
    </Transition>
  </component>
</template>

<style>
.au-list-group__items { display: flex; flex-direction: column; }
.au-list--nav .au-list-group__items { gap: 1px; }
.au-list-group > .au-list-item .au-list-item__append .au-icon { transition: transform var(--au-duration) var(--au-ease); }
</style>
