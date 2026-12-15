<script setup lang="ts">
import { ref } from 'vue'
import AuSlider, { type SliderProps } from './AuSlider.vue'
import { validationDefaults } from './validation'

/**
 * Slider con dos manijas para elegir un intervalo (precio, fechas, tamaño).
 * El `v-model` es `[desde, hasta]`.
 */
const props = withDefaults(defineProps<SliderProps>(), { ...validationDefaults, min: 0, max: 100, step: 1 })
const model = defineModel<number[]>({ default: () => [0, 100] })
const slider = ref<InstanceType<typeof AuSlider>>()
defineExpose({
  validate: () => slider.value?.validate(),
  reset: () => slider.value?.reset(),
  resetValidation: () => slider.value?.resetValidation(),
})
</script>

<template>
  <AuSlider ref="slider" v-model="model" v-bind="props" class="au-range-slider">
    <template v-for="(_, name) in $slots" #[name]="p"><slot :name="name" v-bind="p ?? {}" /></template>
  </AuSlider>
</template>
