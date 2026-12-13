<script setup lang="ts">
import AuIcon from './AuIcon.vue'

/** Zona de mensajes bajo un campo (VMessages): errores con icono o ayuda. */
defineProps<{ type: 'error' | 'hint'; messages: string[] }>()
</script>

<template>
  <div class="au-messages" :class="`au-messages--${type}`" :role="type === 'error' ? 'alert' : undefined" aria-live="polite">
    <slot :messages="messages" :type="type">
      <span v-for="(m, i) in messages" :key="i" class="au-messages__item">
        <AuIcon v-if="type === 'error'" name="error" :size="14" />{{ m }}
      </span>
    </slot>
  </div>
</template>

<style>
.au-messages { display: flex; flex-direction: column; gap: 2px; font-size: var(--au-text-sm); color: var(--au-text-secondary); }
.au-messages:empty { display: none; }
.au-messages--error { color: var(--au-error); }
.au-messages__item { display: inline-flex; align-items: center; gap: 4px; }
</style>
