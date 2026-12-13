<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { AuNav, AuNavDrawer, AuButton, AuTooltip, AuBadge, AuIcon, AuMenu, type IconName, type MenuEntry } from '../components'
import { sections } from './router'
import { useTheme } from '../components'
const { name: theme, isDark, toggle: toggleTheme, names: themeNames, preference, change: changeTheme, resolve: resolveTheme } = useTheme()
const themeMenu = computed<MenuEntry[]>(() => [
  { type: 'label', label: 'Tema' },
  ...themeNames.value.map((n) => ({ type: 'checkbox' as const, label: resolveTheme(n).label, checked: preference.value !== 'system' && theme.value === n, onToggle: () => changeTheme(n) })),
  { type: 'separator' },
  { type: 'checkbox', label: 'Seguir al sistema', checked: preference.value === 'system', onToggle: () => changeTheme('system') },
  { type: 'separator' },
  { label: 'Crear un tema…', icon: 'palette', onSelect: () => router.push('/temas') },
])

const route = useRoute()
const router = useRouter()
const main = ref<HTMLElement>()
const query = ref('')
const navOpen = ref<boolean | null>(null) // null: abierto en escritorio, cerrado en móvil

const navSections = computed(() =>
  sections.map((s) => ({
    title: s.title,
    items: s.routes
      .filter((r) => !query.value || r.title.toLowerCase().includes(query.value.toLowerCase()))
      .map((r) => ({ label: r.title, to: r.path, icon: r.icon as IconName | undefined })),
  })).filter((s) => s.items.length),
)

watch(() => route.fullPath, () => {
  main.value?.scrollTo({ top: 0 })
})

function onSearchKey(e: KeyboardEvent) {
  if (e.key === 'Enter' && navSections.value[0]?.items[0]) {
    router.push(navSections.value[0].items[0].to!)
    query.value = ''
  }
}
</script>

<template>
  <div class="docs">
    <header class="docs__header">
      <AuButton class="docs__menu-btn" variant="text" icon-only icon="menu" :aria-label="navOpen ? 'Ocultar menú' : 'Mostrar menú'" @click="navOpen = !navOpen" />
      <RouterLink to="/" class="docs__brand">
        <span class="docs__logo">AU</span>
        <span class="docs__brand-name">Aura</span>
        <span class="docs__brand-sub">Design System</span>
      </RouterLink>
      <AuBadge color="primary">v1.0</AuBadge>
      <div class="docs__spacer" />
      <span class="docs__built">sobre <code>@vuetify/v0</code></span>
      <AuMenu :items="themeMenu" icon="palette" :label="resolveTheme(theme).label" placement="bottom span-left" />
      <AuTooltip :text="isDark ? 'Tema claro' : 'Tema oscuro'">
        <AuButton variant="text" icon-only :icon="isDark ? 'sun' : 'moon'" aria-label="Cambiar tema" @click="toggleTheme" />
      </AuTooltip>
    </header>
    <AuNavDrawer v-model="navOpen" class="docs__side" :width="260">
      <label class="docs__search">
        <AuIcon name="search" :size="14" />
        <input v-model="query" placeholder="Buscar página…" @keydown="onSearchKey" />
      </label>
      <AuNav :sections="navSections" />
    </AuNavDrawer>
    <main ref="main" class="docs__main">
      <RouterView v-slot="{ Component, route: r }">
        <Transition name="au-page" mode="out-in">
          <component :is="Component" :key="r.path" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<style>
.docs { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: var(--au-header-height) 1fr; height: 100vh; }
.docs__header { grid-column: 1 / -1; display: flex; align-items: center; gap: 10px; padding: 0 12px 0 16px; border-bottom: 1px solid var(--au-border-strong); background: var(--au-bg-panel); }
.docs__brand { display: flex; align-items: baseline; gap: 6px; color: var(--au-text); text-decoration: none; }
.docs__logo { align-self: center; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 7px; background: linear-gradient(135deg, #3574f0, #9a5cf0); color: #fff; font-size: 10px; font-weight: 700; }
.docs__brand-name { font-weight: var(--au-weight-semibold); font-size: var(--au-text-lg); }
.docs__brand-sub { color: var(--au-text-secondary); }
.docs__spacer { flex: 1; }
.docs__built { color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.docs__built code { font-size: var(--au-text-xs); padding: 1px 4px; border-radius: 3px; background: var(--au-bg-sunken); }
.docs__side .au-navdrawer__panel { border-color: var(--au-border-strong); }
.docs__search { display: flex; align-items: center; gap: 6px; margin: 12px 12px 0; height: var(--au-control-md); padding: 0 8px; border: 1px solid var(--au-border-control); border-radius: var(--au-radius-md); background: var(--au-bg-input); color: var(--au-icon); }
.docs__search:focus-within { border-color: var(--au-focus); box-shadow: 0 0 0 1px var(--au-focus); }
.docs__search input { flex: 1; min-width: 0; border: 0; outline: 0; background: none; color: var(--au-text); }
.docs__main { overflow: auto; background: var(--au-bg-canvas); }


@media (max-width: 860px) {
  .docs__built, .docs__brand-sub { display: none; }
}
</style>
