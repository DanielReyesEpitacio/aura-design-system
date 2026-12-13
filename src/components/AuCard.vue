<script setup lang="ts">
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'

/** Contenedor con cabecera opcional (título, subtítulo, acciones) y pie. */
withDefaults(
  defineProps<{ title?: string; subtitle?: string; icon?: IconName; padding?: 'none' | 'sm' | 'md'; interactive?: boolean; selected?: boolean }>(),
  { padding: 'md' },
)
</script>

<template>
  <section class="au-card" :class="[`au-card--pad-${padding}`, { 'au-card--interactive': interactive }]" :data-selected="selected || undefined">
    <header v-if="title || $slots.header || $slots.title || $slots.actions || $slots.append" class="au-card__header">
      <slot name="header">
        <slot name="prepend"><AuIcon v-if="icon" :name="icon" class="au-card__icon" /></slot>
        <div class="au-card__titles">
          <h3 class="au-card__title"><slot name="title">{{ title }}</slot></h3>
          <p v-if="subtitle || $slots.subtitle" class="au-card__subtitle"><slot name="subtitle">{{ subtitle }}</slot></p>
        </div>
      </slot>
      <div v-if="$slots.actions || $slots.append" class="au-card__actions"><slot name="append" /><slot name="actions" /></div>
    </header>
    <div v-if="$slots.default || $slots.text" class="au-card__body"><slot><slot name="text" /></slot></div>
    <footer v-if="$slots.footer" class="au-card__footer"><slot name="footer" /></footer>
  </section>
</template>

<style>
.au-card { --_p: 16px; display: flex; flex-direction: column; min-width: 0; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); background: var(--au-bg-canvas); }
.au-card--pad-sm { --_p: 12px; }
.au-card--pad-none { --_p: 0; }
.au-card--interactive { cursor: pointer; transition: border-color var(--au-duration) var(--au-ease), box-shadow var(--au-duration) var(--au-ease); }
.au-card--interactive:hover { border-color: var(--au-border-control-hover); box-shadow: var(--au-shadow-popup); }
.au-card[data-selected] { border-color: var(--au-accent); box-shadow: 0 0 0 1px var(--au-accent); }
.au-card__header { display: flex; align-items: flex-start; gap: 8px; padding: 12px 12px 0 16px; min-height: 40px; }
.au-card__icon { margin-top: 2px; color: var(--au-icon); }
.au-card__titles { flex: 1; min-width: 0; }
.au-card__title { margin: 0; font-size: var(--au-text-md); font-weight: var(--au-weight-semibold); line-height: 20px; }
.au-card__subtitle { margin: 0; font-size: var(--au-text-sm); color: var(--au-text-secondary); }
.au-card__actions { display: flex; align-items: center; gap: 4px; margin-top: -2px; }
.au-card__body { flex: 1; padding: var(--_p); min-width: 0; }
.au-card__header + .au-card__body { padding-top: calc(var(--_p) * 0.75); }
.au-card__footer { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 10px 16px; border-top: 1px solid var(--au-border); }
</style>
