<script setup lang="ts">
import { TooltipRoot, TooltipActivator, TooltipContent } from '@vuetify/v0'

/** Tooltip con atajo de teclado opcional, al estilo de un IDE. */
withDefaults(
  defineProps<{ text: string; shortcut?: string; placement?: 'top' | 'bottom' | 'left' | 'right' }>(),
  { placement: 'bottom' },
)
</script>

<template>
  <TooltipRoot :position-area="placement" :open-delay="400" :close-delay="0">
    <TooltipActivator as="span" class="au-tooltip__activator">
      <!-- Como Vuetify: #activator es el objetivo y el default, el contenido.
           Atajo de Aura: sin #activator, el default es el objetivo y `text` el contenido. -->
      <slot v-if="$slots.activator" name="activator" />
      <slot v-else />
    </TooltipActivator>
    <TooltipContent class="au-tooltip">
      <slot v-if="$slots.activator" />
      <slot v-else name="content">
        {{ text }}
        <kbd v-if="shortcut" class="au-tooltip__kbd">{{ shortcut }}</kbd>
      </slot>
    </TooltipContent>
  </TooltipRoot>
</template>

<style>
.au-tooltip__activator { display: inline-flex; }
.au-tooltip:popover-open {
  display: inline-flex;
}
.au-tooltip {
  align-items: center;
  gap: 8px;
  margin: 6px !important;
  padding: 6px 10px !important;
  border-radius: var(--au-radius-md);
  background: var(--au-bg-elevated) !important;
  color: var(--au-text) !important;
  box-shadow: var(--au-shadow-popup);
  font-size: var(--au-text-sm);
  white-space: nowrap;
}
.au-tooltip__kbd {
  font-family: var(--au-font-sans);
  color: var(--au-text-secondary);
}
</style>
