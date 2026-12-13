<script setup lang="ts">
import { resolveComponent } from 'vue'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'

/** Ruta de navegación. El último elemento es la página actual. */
defineProps<{ items: { label: string; to?: string; icon?: IconName }[] }>()
const RouterLink = resolveComponent('RouterLink')
</script>

<template>
  <nav class="au-crumbs" aria-label="Ruta de navegación">
    <ol>
      <li v-for="(item, i) in items" :key="i">
        <span v-if="i > 0" class="au-crumbs__sep" aria-hidden="true"><slot name="divider"><AuIcon name="chevron-right" :size="12" /></slot></span>
        <component
          :is="item.to && i < items.length - 1 ? RouterLink : 'span'"
          :to="item.to"
          class="au-crumbs__item"
          :aria-current="i === items.length - 1 ? 'page' : undefined"
        >
          <slot name="item" :item="item" :index="i" :is-last="i === items.length - 1">
            <slot name="prepend" :item="item" :index="i"><AuIcon v-if="item.icon" :name="item.icon" :size="14" /></slot>
            <slot name="title" :item="item" :index="i">{{ item.label }}</slot>
          </slot>
        </component>
      </li>
    </ol>
  </nav>
</template>

<style>
.au-crumbs ol { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin: 0; padding: 0; list-style: none; }
.au-crumbs li { display: inline-flex; align-items: center; gap: 4px; }
.au-crumbs__sep { color: var(--au-text-disabled); }
.au-crumbs__item { display: inline-flex; align-items: center; gap: 4px; padding: 2px 4px; border-radius: var(--au-radius-sm); color: var(--au-text-secondary); text-decoration: none; }
a.au-crumbs__item:hover { background: var(--au-bg-hover); color: var(--au-text); }
.au-crumbs__item[aria-current='page'] { color: var(--au-text); font-weight: var(--au-weight-medium); }
</style>
