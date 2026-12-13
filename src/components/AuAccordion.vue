<script setup lang="ts">
import {
  ExpansionPanelGroup,
  ExpansionPanelRoot,
  ExpansionPanelHeader,
  ExpansionPanelActivator,
  ExpansionPanelCue,
  ExpansionPanelContent,
} from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'

/** Secciones plegables. Contenido de cada sección: slot con el nombre del `value`. */
withDefaults(
  defineProps<{
    items: { title: string; value: string; icon?: IconName; subtitle?: string; disabled?: boolean }[]
    multiple?: boolean
    variant?: 'bordered' | 'flush'
  }>(),
  { variant: 'bordered' },
)
const model = defineModel<string | string[]>()
</script>

<template>
  <ExpansionPanelGroup v-model="model" :multiple="multiple">
    <div class="au-accordion" :class="`au-accordion--${variant}`">
      <ExpansionPanelRoot v-for="item in items" :key="item.value" :value="item.value" :disabled="item.disabled">
        <div class="au-accordion__panel">
          <ExpansionPanelHeader class="au-accordion__header">
            <ExpansionPanelActivator class="au-accordion__activator">
              <ExpansionPanelCue class="au-accordion__cue"><slot name="actions" :item="item"><AuIcon name="chevron-right" :size="14" /></slot></ExpansionPanelCue>
              <slot name="title" :item="item">
                <AuIcon v-if="item.icon" :name="item.icon" class="au-accordion__icon" />
                <span class="au-accordion__title">{{ item.title }}</span>
                <span v-if="item.subtitle" class="au-accordion__subtitle">{{ item.subtitle }}</span>
              </slot>
            </ExpansionPanelActivator>
          </ExpansionPanelHeader>
          <ExpansionPanelContent class="au-accordion__content">
            <slot :name="item.value" :item="item"><slot name="text" :item="item" /></slot>
          </ExpansionPanelContent>
        </div>
      </ExpansionPanelRoot>
    </div>
  </ExpansionPanelGroup>
</template>

<style>
.au-accordion--bordered { border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); overflow: hidden; }
.au-accordion__panel + .au-accordion__panel { border-top: 1px solid var(--au-border-strong); }
.au-accordion__header { margin: 0; font: inherit; }
.au-accordion__activator {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 36px;
  padding: 0 12px 0 10px;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
}
.au-accordion__activator:hover { background: var(--au-bg-hover); }
.au-accordion__activator:focus-visible { outline: 2px solid var(--au-focus); outline-offset: -2px; }
.au-accordion__activator[data-disabled] { color: var(--au-text-disabled); cursor: default; background: none; }
.au-accordion__cue { display: grid; color: var(--au-icon); transition: transform var(--au-duration) var(--au-ease); }
.au-accordion__cue[data-state='open'] { transform: rotate(90deg); }
.au-accordion__icon { color: var(--au-icon); }
.au-accordion__title { flex: 1; font-weight: var(--au-weight-medium); }
.au-accordion__subtitle { color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.au-accordion__content { padding: 4px 16px 14px 34px; color: var(--au-text-secondary); }
.au-accordion__content[hidden] { display: none; }
.au-accordion--flush .au-accordion__activator { padding-left: 0; }
.au-accordion--flush .au-accordion__content { padding-left: 22px; }
</style>
