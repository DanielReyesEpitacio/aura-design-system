<script setup lang="ts">
import { computed, getCurrentInstance, onMounted, shallowRef } from 'vue'
import { useGroupItem } from './group'
import { AuSlideGroupKey } from './groups'

/**
 * Elemento de un `AuSlideGroup`. No pinta nada propio: su slot recibe el estado
 * (`isSelected`, `toggle`, `selectedClass`…) para que lo apliques a tu marcado.
 */
const props = defineProps<{
  /** Valor en el `v-model` del grupo. Por defecto, su posición. */
  value?: unknown
  disabled?: boolean
  /** Clase cuando está elegido. */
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

const el = shallowRef<HTMLElement>()
const item = useGroupItem(AuSlideGroupKey, { value: () => props.value, disabled: () => props.disabled, el })
// El slot no tiene raíz propia: el elemento a desplazar es el primer nodo que pinta.
const instance = getCurrentInstance()
onMounted(() => {
  const node = instance?.subTree.el
  el.value = node instanceof HTMLElement ? node : (node?.nextElementSibling as HTMLElement | undefined)
})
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
