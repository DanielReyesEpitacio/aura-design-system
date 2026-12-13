<script setup lang="ts">
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'

/** Estado vacío: explica por qué no hay nada y qué hacer a continuación. */
withDefaults(defineProps<{ title: string; description?: string; icon?: IconName; compact?: boolean }>(), { icon: 'inbox' })
</script>

<template>
  <div class="au-empty" :class="{ 'au-empty--compact': compact }">
    <slot name="media"><span class="au-empty__icon"><AuIcon :name="icon" :size="compact ? 18 : 24" /></span></slot>
    <strong class="au-empty__title"><slot name="title">{{ title }}</slot></strong>
    <p v-if="description || $slots.text" class="au-empty__desc"><slot name="text">{{ description }}</slot></p>
    <div v-if="$slots.default || $slots.actions" class="au-empty__actions"><slot name="actions" /><slot /></div>
  </div>
</template>

<style>
.au-empty { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 40px 24px; text-align: center; }
.au-empty--compact { padding: 20px 16px; }
.au-empty__icon { display: grid; place-items: center; width: 48px; height: 48px; margin-bottom: 6px; border-radius: var(--au-radius-xl); background: var(--au-bg-sunken); color: var(--au-icon); }
.au-empty--compact .au-empty__icon { width: 36px; height: 36px; }
.au-empty__title { font-size: var(--au-text-lg); font-weight: var(--au-weight-semibold); }
.au-empty--compact .au-empty__title { font-size: var(--au-text-md); }
.au-empty__desc { max-width: 380px; margin: 0; color: var(--au-text-secondary); }
.au-empty__actions { display: flex; gap: 8px; margin-top: 10px; }
</style>
