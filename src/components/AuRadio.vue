<script setup lang="ts">
import { RadioRoot, RadioIndicator } from '@vuetify/v0'

/**
 * Opción de radio suelta para usar dentro de `AuRadioGroup` cuando necesitas
 * marcado propio entre opciones (descripciones, iconos, tarjetas).
 */
defineProps<{
  /** Valor que toma el `v-model` del grupo al elegirla. */
  value: unknown
  /** Texto (también slot `label`). */
  label?: string
  disabled?: boolean
}>()
</script>

<template>
  <label class="au-radio" :data-disabled="disabled || undefined">
    <RadioRoot class="au-radio__dot" :value="value" :disabled="disabled">
      <RadioIndicator class="au-radio__inner"><slot name="input" /></RadioIndicator>
    </RadioRoot>
    <span v-if="label || $slots.label || $slots.default" class="au-radio__label"><slot name="label"><slot>{{ label }}</slot></slot></span>
  </label>
</template>
