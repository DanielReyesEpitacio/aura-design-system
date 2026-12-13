<script setup lang="ts">
import { MenuRoot, MenuContext, MenuContent } from '@vuetify/v0'
import AuMenuList from './AuMenuList.vue'
import type { MenuEntry } from './menu'

/** Menú contextual: clic derecho sobre el contenido del slot. */
defineProps<{ items: MenuEntry[] }>()
</script>

<template>
  <MenuRoot>
    <MenuContext class="au-context">
      <slot />
    </MenuContext>
    <MenuContent class="au-menu">
      <slot name="content">
        <AuMenuList :items="items">
          <template v-for="(_, name) in $slots" #[name]="p"><slot v-if="name !== 'activator' && name !== 'default' && name !== 'content'" :name="name" v-bind="p ?? {}" /></template>
        </AuMenuList>
      </slot>
    </MenuContent>
  </MenuRoot>
</template>

<style>
.au-context { outline: none; }
</style>
