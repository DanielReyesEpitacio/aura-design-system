<script setup lang="ts">
import { MenuItem, MenuSeparator, MenuCheckboxItem, MenuSub, MenuSubActivator, MenuSubContent } from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import type { MenuEntry } from './menu'

/** Lista de entradas de menú (recursiva para submenús). Uso interno. */
defineProps<{ items: MenuEntry[] }>()
// Slots explícitos: el componente se usa a sí mismo y reenvía todos los slots al submenú.
defineSlots<Record<string, (props: any) => any>>()
</script>

<template>
  <template v-for="(entry, i) in items" :key="i">
    <MenuSeparator v-if="entry.type === 'separator'" class="au-menu__sep"><slot name="divider" /></MenuSeparator>
    <div v-else-if="entry.type === 'label'" class="au-menu__group-label"><slot name="subheader" :item="entry">{{ entry.label }}</slot></div>
    <MenuCheckboxItem
      v-else-if="entry.type === 'checkbox'"
      class="au-menu__item"
      :label="entry.label"
      :disabled="entry.disabled"
      @click="entry.onToggle?.(!entry.checked)"
    >
      <slot name="item" :item="entry" :index="i">
        <slot name="prepend" :item="entry"><AuIcon name="check" class="au-menu__lead" :style="{ visibility: entry.checked ? 'visible' : 'hidden' }" /></slot>
        <span class="au-menu__text"><slot name="title" :item="entry">{{ entry.label }}</slot></span>
        <slot name="append" :item="entry" />
      </slot>
    </MenuCheckboxItem>
    <MenuSub v-else-if="entry.children?.length">
      <MenuSubActivator class="au-menu__item" :label="entry.label" :disabled="entry.disabled">
        <slot name="prepend" :item="entry"><AuIcon v-if="entry.icon" :name="entry.icon" class="au-menu__lead" /><span v-else class="au-menu__lead" /></slot>
        <span class="au-menu__text"><slot name="title" :item="entry">{{ entry.label }}</slot></span>
        <AuIcon name="chevron-right" :size="14" class="au-menu__shortcut" />
      </MenuSubActivator>
      <MenuSubContent class="au-menu" position-area="right span-bottom">
        <AuMenuList :items="entry.children">
          <template v-for="(_, name) in $slots" #[name]="p"><slot :name="name" v-bind="p ?? {}" /></template>
        </AuMenuList>
      </MenuSubContent>
    </MenuSub>
    <MenuItem
      v-else
      class="au-menu__item"
      :class="{ 'au-menu__item--danger': entry.danger }"
      :label="entry.label"
      :disabled="entry.disabled"
      @click="entry.onSelect?.()"
    >
      <slot name="item" :item="entry" :index="i">
        <slot name="prepend" :item="entry"><AuIcon v-if="entry.icon" :name="entry.icon" class="au-menu__lead" /><span v-else class="au-menu__lead" /></slot>
        <span class="au-menu__text"><slot name="title" :item="entry">{{ entry.label }}</slot></span>
        <slot name="append" :item="entry"><kbd v-if="entry.shortcut" class="au-menu__shortcut">{{ entry.shortcut }}</kbd></slot>
      </slot>
    </MenuItem>
  </template>
</template>
