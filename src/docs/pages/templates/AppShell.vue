<script setup lang="ts">
import { ref } from 'vue'
import { AuApp, AuAppBar, AuAppBarNavIcon, AuMain, AuSpacer, AuNav, AuNavDrawer, AuButton, AuTextField, AuMenu, AuAvatar, AuTooltip, AuKbd } from '../../../components'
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
  <AuApp full-height class="shell">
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
    <!-- El cajón va antes en el marcado: ocupa todo el alto y la barra se coloca a su lado. -->
    <AuAppBar class="shell__top">
      <template #prepend>
        <AuAppBarNavIcon :aria-label="drawer ? 'Ocultar menú' : 'Mostrar menú'" @click="drawer = !drawer" />
      </template>
      <template #title>{{ title }}</template>
      <div class="shell__search">
        <AuTextField v-model="q" icon="search" placeholder="Buscar…">
          <template #append-inner><AuKbd keys="Ctrl+K" /></template>
        </AuTextField>
      </div>
      <AuSpacer />
      <slot name="top-actions" />
      <AuTooltip text="Notificaciones"><AuButton variant="text" icon-only icon="bell" aria-label="Notificaciones" /></AuTooltip>
      <AuTooltip :text="isDark ? 'Tema claro' : 'Tema oscuro'"><AuButton variant="text" icon-only :icon="isDark ? 'sun' : 'moon'" aria-label="Cambiar tema" @click="toggleTheme" /></AuTooltip>
      <AuMenu :items="[{ type: 'label', label: 'ana.garcia@ejemplo.com' }, { label: 'Perfil', icon: 'user' }, { label: 'Ajustes', icon: 'settings' }, { type: 'separator' }, { label: 'Cerrar sesión', icon: 'logout' }]" placement="bottom span-left" :chevron="false">
        <template #activator><span class="shell__me"><AuAvatar name="Ana García" :size="26" status="online" /></span></template>
      </AuMenu>
    </AuAppBar>
    <AuMain scrollable><slot /></AuMain>
  </AuApp>
</template>

<style>
.shell__brand { display: flex; align-items: center; gap: 10px; height: var(--au-header-height); padding: 0 16px; border-bottom: 1px solid var(--au-border); white-space: nowrap; }
.shell__logo { display: grid; place-items: center; flex: none; width: 24px; height: 24px; border-radius: var(--au-radius-md); background: var(--au-accent); color: var(--au-on-accent); font-size: 10px; font-weight: 700; }
.shell__org { font-weight: 600; }
.shell__side-foot { padding: 8px 12px; border-top: 1px solid var(--au-border); display: flex; justify-content: flex-start; }
.shell__top .au-appbar__content { gap: 6px; padding-right: 16px; }
.shell__search { width: 300px; }
.shell__me { display: inline-flex; padding: 2px; border-radius: 50%; cursor: pointer; }
.dash__flush { border: 0 !important; border-radius: 0 !important; }
@media (max-width: 760px) {
  .shell__search { display: none; }
}
</style>
