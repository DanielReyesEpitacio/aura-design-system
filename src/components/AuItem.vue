<script setup lang="ts">
import { computed } from 'vue'
import { useGroupItem } from './group'
import { AuItemGroupKey } from './groups'

/**
 * Elemento de un `AuItemGroup`. No pinta nada propio: su slot recibe el estado
 * (`isSelected`, `toggle`, `selectedClass`…) para que lo apliques a tu marcado.
 */
const props = defineProps<{
  /** Valor en el `v-model` del grupo. Por defecto, su posición. */
  value?: unknown
  disabled?: boolean
  /** Clase cuando está elegido (manda sobre la del grupo). */
  selectedClass?: string
}>()
defineSlots<{
  default(p: {
    isSelected: boolean
    selectedClass: string | false | undefined
    select: (v: boolean) => void
    toggle: () => void
    value: unknown
    disabled: boolean
  }): unknown
}>()

const item = useGroupItem(AuItemGroupKey, { value: () => props.value, disabled: () => props.disabled })
if (!item) console.warn('[Aura] AuItem debe estar dentro de un AuItemGroup.')
const isSelected = computed(() => !!item?.isSelected.value)
</script>

<template>
  <slot
    :is-selected="isSelected"
    :selected-class="isSelected && (selectedClass ?? item?.selectedClass.value)"
    :select="(v: boolean) => item?.select(v)"
    :toggle="() => item?.toggle()"
    :value="item?.value.value"
    :disabled="!!item?.disabled.value"
  />
</template>
