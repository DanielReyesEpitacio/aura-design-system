<script setup lang="ts">
import { MenuRoot, MenuActivator, MenuContent } from '@vuetify/v0'
import AuIcon from './AuIcon.vue'
import AuMenuList from './AuMenuList.vue'
import type { MenuEntry } from './menu'
import type { IconName } from './icons'

/**
 * Menú desplegable. Pasa tu propio disparador en el slot `activator`,
 * o usa `label` / `icon` para el botón por defecto.
 */
withDefaults(
  defineProps<{
    items: MenuEntry[]
    label?: string
    icon?: IconName
    placement?: string
    chevron?: boolean
  }>(),
  { placement: 'bottom span-right', chevron: true },
)
</script>

<template>
  <MenuRoot>
    <MenuActivator v-if="$slots.activator" as="span" class="au-menu__activator-slot">
      <slot name="activator" />
    </MenuActivator>
    <MenuActivator v-else class="au-menu__activator" :aria-label="label ? undefined : 'Más opciones'">
      <AuIcon v-if="icon" :name="icon" />
      <span v-if="label">{{ label }}</span>
      <AuIcon v-if="label && chevron" name="chevron-down" :size="14" />
    </MenuActivator>
    <MenuContent class="au-menu" :position-area="placement">
      <slot>
        <AuMenuList :items="items">
          <template v-for="(_, name) in $slots" #[name]="p"><slot v-if="name !== 'activator' && name !== 'default'" :name="name" v-bind="p ?? {}" /></template>
        </AuMenuList>
      </slot>
    </MenuContent>
  </MenuRoot>
</template>

<style>
.au-menu__activator-slot { display: inline-flex; }
.au-menu__activator {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: var(--au-control-md);
  padding: 0 8px;
  border: 0;
  border-radius: var(--au-radius-md);
  background: transparent;
  color: var(--au-text);
  cursor: pointer;
}
.au-menu__activator > .au-icon { color: var(--au-icon); }
.au-menu__activator:hover { background: var(--au-bg-hover); }
.au-menu__activator[data-open] { background: var(--au-bg-pressed); }

.au-menu {
  min-width: 200px;
  max-height: 70vh;
  overflow: auto;
  margin: 4px !important;
  padding: 6px !important;
  border-radius: var(--au-radius-lg);
  background: var(--au-bg-elevated) !important;
  box-shadow: var(--au-shadow-popup);
  outline: none;
}
.au-menu__item {
  display: flex;
  align-items: center;
  gap: 8px;
  height: var(--au-row);
  padding: 0 8px 0 6px;
  border-radius: var(--au-radius-md);
  white-space: nowrap;
  cursor: pointer;
  outline: none;
}
.au-menu__item[data-highlighted],
.au-menu__item[data-open] { background: var(--au-bg-selected); }
.au-menu__item[data-disabled] { color: var(--au-text-disabled); cursor: default; background: none; }
.au-menu__item--danger { color: var(--au-error); }
.au-menu__item--danger .au-menu__lead { color: var(--au-error); }
.au-menu__lead { width: 16px; color: var(--au-icon); flex: none; }
.au-menu__text { flex: 1; }
.au-menu__shortcut { margin-left: 24px; font-family: var(--au-font-sans); font-size: var(--au-text-sm); color: var(--au-text-secondary); }
.au-menu__sep { height: 1px; margin: 4px 6px; background: var(--au-border-strong); }
.au-menu__group-label { padding: 6px 8px 2px 30px; font-size: var(--au-text-xs); font-weight: var(--au-weight-semibold); color: var(--au-text-secondary); text-transform: uppercase; letter-spacing: 0.04em; }
</style>
