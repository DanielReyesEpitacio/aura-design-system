<script setup lang="ts">
import { ref } from 'vue'
import { createForm, type SubmitEventPromise, type ValidateOn } from './validation'

/**
 * Formulario con validación (VForm de Vuetify). Los campos de Aura que tenga
 * dentro se registran solos.
 *
 * - `v-model`: `true` si todo es válido, `false` si algo falla, `null` si aún no se sabe.
 * - `@submit`: el evento es también una promesa `{ valid, errors }` (usa `@submit.prevent`).
 * - Expone `validate()`, `reset()`, `resetValidation()`, `isValid`, `items`, `errors`.
 */
const props = withDefaults(
  defineProps<{
    disabled?: boolean
    readonly?: boolean
    fastFail?: boolean
    validateOn?: ValidateOn
  }>(),
  { validateOn: 'input' },
)
const model = defineModel<boolean | null>({ default: null })
const emit = defineEmits<{ submit: [e: SubmitEventPromise]; reset: [e: Event] }>()

const form = createForm(props, model)
const formRef = ref<HTMLFormElement>()

function onSubmit(_e: Event) {
  const e = _e as SubmitEventPromise
  const ready = form.validate()
  e.then = ready.then.bind(ready) as SubmitEventPromise['then']
  e.catch = ready.catch.bind(ready) as SubmitEventPromise['catch']
  e.finally = ready.finally.bind(ready) as SubmitEventPromise['finally']
  emit('submit', e)
  if (!e.defaultPrevented) {
    ready.then(({ valid }) => {
      if (valid) formRef.value?.submit()
    })
  }
  e.preventDefault()
}

function onReset(e: Event) {
  e.preventDefault()
  form.reset()
  emit('reset', e)
}

defineExpose(form)
</script>

<template>
  <form ref="formRef" class="au-form" novalidate @submit="onSubmit" @reset="onReset">
    <slot
      :errors="form.errors.value"
      :is-disabled="form.isDisabled.value"
      :is-readonly="form.isReadonly.value"
      :is-validating="form.isValidating.value"
      :is-valid="form.isValid.value"
      :items="form.items.value"
      :validate="form.validate"
      :reset="form.reset"
      :reset-validation="form.resetValidation"
    />
  </form>
</template>
