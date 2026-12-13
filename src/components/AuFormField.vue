<script setup lang="ts">
/**
 * Envoltorio de campo: etiqueta, ayuda y error alrededor de cualquier control.
 * `inline` coloca la etiqueta a la izquierda (formularios de ajustes).
 */
defineProps<{
  label?: string
  hint?: string
  error?: string
  required?: boolean
  inline?: boolean
  labelWidth?: string
}>()
</script>

<template>
  <div class="au-form-field" :class="{ 'au-form-field--inline': inline }" :style="labelWidth ? { '--_lw': labelWidth } : undefined">
    <span v-if="label || $slots.label" class="au-form-field__label">
      <slot name="label" :label="label" :required="required">{{ label }}<span v-if="required" class="au-form-field__req" aria-hidden="true">*</span></slot>
    </span>
    <div class="au-form-field__control">
      <slot />
      <slot name="details" :error="error" :hint="hint">
        <span v-if="error" class="au-form-field__error">{{ error }}</span>
        <span v-else-if="hint" class="au-form-field__hint">{{ hint }}</span>
      </slot>
    </div>
  </div>
</template>

<style>
.au-form-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.au-form-field--inline { display: grid; grid-template-columns: var(--_lw, 180px) 1fr; align-items: start; gap: 12px; }
.au-form-field--inline .au-form-field__label { padding-top: 5px; color: var(--au-text); }
.au-form-field__label { color: var(--au-text); }
.au-form-field__req { margin-left: 2px; color: var(--au-error); }
.au-form-field__control { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.au-form-field__hint { font-size: var(--au-text-sm); color: var(--au-text-secondary); }
.au-form-field__error { font-size: var(--au-text-sm); color: var(--au-error); }
</style>
