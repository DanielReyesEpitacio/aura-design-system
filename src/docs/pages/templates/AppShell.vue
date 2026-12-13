<script setup lang="ts">
import { ref } from 'vue'
import { AuNav, AuNavDrawer, AuButton, AuTextField, AuMenu, AuAvatar, AuTooltip, AuKbd } from '../../../components'
import { useTheme } from '../../../components'
const { isDark, toggle: toggleTheme } = useTheme()

defineProps<{ title?: string }>()
/* Como en Vuetify: el menú se oculta solo en móvil; en escritorio se puede estrechar (rail) u ocultar. */
const drawer = ref<boolean | null>(null)
const rail = ref(false)
const q = ref('')

const sections = [
  { items: [
    { label: 'Dashboard', icon: 'grid' as const, to: '/plantillas/dashboard' },
    { label: 'Usuarios', icon: 'users' as const, to: '/plantillas/usuarios', badge: 24 },
    { label: 'Tablero', icon: 'layers' as const, to: '/plantillas/kanban' },
  ] },
  { title: 'Cuenta', items: [
    { label: 'Ajustes', icon: 'settings' as const, to: '/plantillas/ajustes' },
    { label: 'Alta guiada', icon: 'zap' as const, to: '/plantillas/asistente' },
  ] },
]
</script>

<template>
  <div class="shell">
    <AuNavDrawer v-model="drawer" v-model:rail="rail" expand-on-hover class="shell__side">
      <template #prepend>
        <div class="shell__brand">
          <span class="shell__logo">AU</span>
          <span class="shell__org">Acme Cloud</span>
        </div>
      </template>
      <AuNav :sections="sections" />
      <template #append="{ temporary }">
        <div v-if="!temporary" class="shell__side-foot">
          <AuTooltip :text="rail ? 'Fijar menú desplegado' : 'Estrechar menú'">
            <AuButton variant="text" size="sm" icon-only :icon="rail ? 'chevron-right' : 'chevron-left'" :aria-label="rail ? 'Expandir menú' : 'Colapsar menú'" @click="rail = !rail" />
          </AuTooltip>
        </div>
      </template>
    </AuNavDrawer>
    <header class="shell__top">
      <AuButton variant="text" icon-only icon="menu" :aria-label="drawer ? 'Ocultar menú' : 'Mostrar menú'" @click="drawer = !drawer" />
      <strong class="shell__title">{{ title }}</strong>
      <div class="shell__search">
        <AuTextField v-model="q" icon="search" placeholder="Buscar…">
          <template #append-inner><AuKbd keys="Ctrl+K" /></template>
        </AuTextField>
      </div>
      <span style="flex: 1" />
      <slot name="top-actions" />
      <AuTooltip text="Notificaciones"><AuButton variant="text" icon-only icon="bell" aria-label="Notificaciones" /></AuTooltip>
      <AuTooltip :text="isDark ? 'Tema claro' : 'Tema oscuro'"><AuButton variant="text" icon-only :icon="isDark ? 'sun' : 'moon'" aria-label="Cambiar tema" @click="toggleTheme" /></AuTooltip>
      <AuMenu :items="[{ type: 'label', label: 'ana.garcia@ejemplo.com' }, { label: 'Perfil', icon: 'user' }, { label: 'Ajustes', icon: 'settings' }, { type: 'separator' }, { label: 'Cerrar sesión', icon: 'logout' }]" placement="bottom span-left" :chevron="false">
        <template #activator><span class="shell__me"><AuAvatar name="Ana García" :size="26" status="online" /></span></template>
      </AuMenu>
    </header>
    <main class="shell__main"><slot /></main>
  </div>
</template>

<style>
.shell { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: var(--au-header-height) 1fr; height: 100vh; background: var(--au-bg-canvas); }
.shell__side { grid-row: 1 / -1; }
.shell__brand { display: flex; align-items: center; gap: 10px; height: var(--au-header-height); padding: 0 16px; border-bottom: 1px solid var(--au-border); white-space: nowrap; }
.shell__logo { display: grid; place-items: center; flex: none; width: 24px; height: 24px; border-radius: var(--au-radius-md); background: var(--au-accent); color: var(--au-on-accent); font-size: 10px; font-weight: 700; }
.shell__org { font-weight: 600; }
.shell__side-foot { padding: 8px 12px; border-top: 1px solid var(--au-border); display: flex; justify-content: flex-start; }
.shell__top { grid-column: 2; display: flex; align-items: center; gap: 6px; padding: 0 16px 0 8px; border-bottom: 1px solid var(--au-border); background: var(--au-bg-panel); min-width: 0; }
.shell__title { font-size: var(--au-text-lg); margin: 0 16px 0 4px; white-space: nowrap; }
.shell__search { width: 300px; }
.shell__me { display: inline-flex; padding: 2px; border-radius: 50%; cursor: pointer; }
.shell__main { grid-column: 2; overflow: auto; min-width: 0; }
.dash__flush { border: 0 !important; border-radius: 0 !important; }
@media (max-width: 760px) {
  .shell__search { display: none; }
}
</style>
