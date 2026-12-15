<script setup lang="ts">
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/**
 * Validación sin marcado: aplica `rules` a su `v-model`, se registra en `AuForm` y pasa
 * el resultado a su slot para que lo pintes a tu manera.
 */
const props = withDefaults(defineProps<ValidationProps>(), { ...validationDefaults })
const model = defineModel<unknown>()
const v = useValidation(props, model)
defineExpose(v.expose)
</script>

<template>
  <slot
    :model-value="model"
    :update-model-value="(value: unknown) => (model = value)"
    :error-messages="v.errorMessages.value"
    :shown-errors="v.shownErrors.value"
    :has-error="v.hasError.value"
    :is-valid="v.isValid.value"
    :is-pristine="v.isPristine.value"
    :is-validating="v.isValidating.value"
    :is-dirty="v.isDirty.value"
    :is-disabled="v.isDisabled.value"
    :is-readonly="v.isReadonly.value"
    :validate="v.validate"
    :reset="v.reset"
    :reset-validation="v.resetValidation"
  />
</template>
