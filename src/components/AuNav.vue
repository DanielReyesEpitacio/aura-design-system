<script setup lang="ts">
import { computed, getCurrentInstance, inject, ref } from 'vue'
import { AuNavDrawerKey } from './navdrawer'
import AuIcon from './AuIcon.vue'
import type { IconName } from './icons'

export interface NavItem {
  label: string
  icon?: IconName
  /** Ruta de vue-router (o URL normal si la app no usa vue-router); sin `to` se selecciona por `key`. */
  to?: string
  key?: string
  badge?: string | number
  children?: NavItem[]
}
export interface NavSection { title?: string; items: NavItem[] }

/** Navegación lateral por secciones, con grupos plegables y contador. */
const props = withDefaults(defineProps<{ sections: NavSection[]; collapsed?: boolean }>(), { collapsed: undefined })
/* Dentro de un AuNavDrawer en modo rail se pliega sola. */
const drawer = inject(AuNavDrawerKey, null)
const isCollapsed = computed(() => props.collapsed ?? drawer?.rail.value ?? false)
const active = defineModel<string>()
// vue-router es opcional: si la app lo tiene se usa RouterLink; si no, un <a href> normal.
const RouterLink = getCurrentInstance()?.appContext.components.RouterLink ?? 'a'
const linkAttrs = (to?: string) => (!to ? { type: 'button' } : RouterLink === 'a' ? { href: to } : { to })
const isActive = (item: NavItem) => !item.to && active.value === (item.key ?? item.label)

const open = ref(new Set(props.sections.flatMap((s) => s.items.filter((i) => i.children).map((i) => i.label))))
function toggle(label: string) {
  open.value.has(label) ? open.value.delete(label) : open.value.add(label)
}
</script>

<template>
  <nav class="au-nav" :class="{ 'au-nav--collapsed': isCollapsed }">
    <div v-for="(section, s) in sections" :key="s" class="au-nav__section">
      <div v-if="section.title" class="au-nav__title"><slot name="subheader" :section="section">{{ section.title }}</slot></div>
      <template v-for="item in section.items" :key="item.label">
        <button v-if="item.children" type="button" class="au-nav__item" :aria-expanded="open.has(item.label)" @click="toggle(item.label)">
          <slot name="prepend" :item="item" :is-active="isActive(item)"><AuIcon v-if="item.icon" :name="item.icon" class="au-nav__icon" /></slot>
          <span class="au-nav__label"><slot name="title" :item="item" :is-active="isActive(item)">{{ item.label }}</slot></span>
          <AuIcon :name="open.has(item.label) ? 'chevron-down' : 'chevron-right'" :size="14" class="au-nav__chev" />
        </button>
        <component
          :is="item.to ? RouterLink : 'button'"
          v-else
          v-bind="linkAttrs(item.to)"
          class="au-nav__item"
          :data-active="(!item.to && active === (item.key ?? item.label)) || undefined"
          :title="isCollapsed ? item.label : undefined"
          @click="!item.to && (active = item.key ?? item.label)"
        >
          <slot name="prepend" :item="item" :is-active="isActive(item)"><AuIcon v-if="item.icon" :name="item.icon" class="au-nav__icon" /></slot>
          <span class="au-nav__label"><slot name="title" :item="item" :is-active="isActive(item)">{{ item.label }}</slot></span>
          <slot name="append" :item="item" :is-active="isActive(item)"><span v-if="item.badge != null" class="au-nav__badge">{{ item.badge }}</span></slot>
        </component>
        <Transition name="au-collapse">
        <div v-if="item.children && open.has(item.label) && !isCollapsed" class="au-nav__children">
          <component
            :is="child.to ? RouterLink : 'button'"
            v-for="child in item.children"
            :key="child.label"
            v-bind="linkAttrs(child.to)"
            class="au-nav__item au-nav__item--child"
            :data-active="(!child.to && active === (child.key ?? child.label)) || undefined"
            @click="!child.to && (active = child.key ?? child.label)"
          >
            <span class="au-nav__label">{{ child.label }}</span>
            <span v-if="child.badge != null" class="au-nav__badge">{{ child.badge }}</span>
          </component>
        </div>
        </Transition>
      </template>
    </div>
  </nav>
</template>

<style>
.au-nav { display: flex; flex-direction: column; gap: 12px; padding: 8px; }
.au-nav__section { display: flex; flex-direction: column; gap: 1px; }
.au-nav__title { padding: 4px 8px; font-size: var(--au-text-xs); font-weight: var(--au-weight-semibold); color: var(--au-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; white-space: nowrap; overflow: hidden; }
.au-nav__item {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 28px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--au-radius-md);
  background: none;
  color: var(--au-text);
  text-align: left;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
}
.au-nav__item:hover { background: var(--au-bg-hover); }
.au-nav__item[data-active],
.au-nav__item.router-link-exact-active { background: var(--au-bg-selected); font-weight: var(--au-weight-medium); }
.au-nav__item:focus-visible { outline: 2px solid var(--au-focus); outline-offset: -2px; }
.au-nav__item--child { padding-left: 32px; }
.au-nav__icon { color: var(--au-icon); }
.au-nav__label { flex: 1; overflow: hidden; text-overflow: ellipsis; }
.au-nav__chev { color: var(--au-icon); }
.au-nav__badge { min-width: 18px; padding: 0 5px; border-radius: var(--au-radius-full); background: var(--au-bg-hover); color: var(--au-text-secondary); font-size: var(--au-text-xs); line-height: 18px; text-align: center; }
.au-nav__children { display: flex; flex-direction: column; gap: 1px; }
/* Plegada (rail): los textos se desvanecen y el icono queda centrado en el ancho del rail. */
.au-nav__item { transition: padding var(--au-duration-slow) var(--au-ease-in-out), background-color var(--au-duration-instant) var(--au-ease), color var(--au-duration-instant) var(--au-ease); }
.au-nav__label, .au-nav__badge, .au-nav__chev, .au-nav__title { transition: opacity var(--au-duration-medium) var(--au-ease); }
.au-nav--collapsed .au-nav__label, .au-nav--collapsed .au-nav__badge, .au-nav--collapsed .au-nav__chev, .au-nav--collapsed .au-nav__title { opacity: 0; }
.au-nav--collapsed .au-nav__item { padding-left: calc((var(--au-rail-width, 52px) - 16px) / 2 - 8px); }
</style>
