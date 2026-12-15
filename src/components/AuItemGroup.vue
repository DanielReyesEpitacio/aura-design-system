<script setup lang="ts">
import { createGroup, type GroupProps } from './group'
import { AuItemGroupKey } from './groups'

/**
 * Selección genérica para cualquier contenido: cada `AuItem` hijo recibe en su slot si está
 * elegido y cómo alternarlo, y tú decides cómo se pinta (tarjetas, mosaicos, planes de precio…).
 */
const props = withDefaults(
  defineProps<GroupProps & {
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { tag: 'div' },
)
const model = defineModel<unknown>()
const group = createGroup(props, model, AuItemGroupKey)
</script>

<template>
  <component :is="tag" class="au-item-group">
    <slot :is-selected="group.isSelected" :select="group.select" :next="group.next" :prev="group.prev" :selected="group.selected.value" />
  </component>
</template>
