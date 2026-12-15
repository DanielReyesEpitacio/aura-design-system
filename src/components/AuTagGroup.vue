<script setup lang="ts">
import { computed, provide } from 'vue'
import { createGroup, type GroupProps } from './group'
import { AuTagDefaultsKey, AuTagGroupKey } from './groups'

/**
 * Grupo de `AuTag` seleccionables: filtros, categorías, opciones rápidas.
 * El `v-model` guarda el `value` del tag elegido (o un array con `multiple`).
 */
const props = withDefaults(
  defineProps<GroupProps & {
    /** Los tags saltan de línea en vez de desplazarse en horizontal. */
    column?: boolean
    /** Los tags elegidos muestran una marca de verificación. */
    filter?: boolean
    /** Color de los tags elegidos. */
    color?: string
    /** Etiqueta HTML del elemento raíz. */
    tag?: string
  }>(),
  { tag: 'div' },
)
const model = defineModel<unknown>()
const group = createGroup(props, model, AuTagGroupKey)
provide(AuTagDefaultsKey, { filter: computed(() => props.filter), color: computed(() => props.color) })
</script>

<template>
  <component :is="tag" class="au-tag-group" :class="{ 'au-tag-group--column': column }" role="group">
    <slot :is-selected="group.isSelected" :select="group.select" :next="group.next" :prev="group.prev" :selected="group.selected.value" />
  </component>
</template>

<style>
.au-tag-group { display: flex; gap: 6px; max-width: 100%; overflow-x: auto; padding: 2px 0; scrollbar-width: none; }
.au-tag-group--column { flex-wrap: wrap; overflow: visible; }
</style>
