<script setup lang="ts">
import { ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import { AuCommandPalette, AuKbd, useToast, AuTabs, AuNav, AuNavDrawer, AuSwitch, AuSegmented, AuBreadcrumbs, AuPagination, AuStepper, AuStepperVertical, AuPageHeader, AuTextField, AuRadioGroup, AuBanner, AuButton, AuBadge, AuMenu } from '../../../components'

const tab = ref('overview')
const editorTab = ref('a')
const editorTabs = ref([
  { label: 'AuTable.vue', value: 'a', icon: 'file' as const, closable: true, modified: true },
  { label: 'tokens.css', value: 'b', icon: 'file' as const, closable: true },
  { label: 'router.ts', value: 'c', icon: 'file' as const, closable: true },
])
const tool = ref('problems')
const nav = ref('Inicio')
const collapsed = ref(false)
const dOpen = ref(true)
const dRail = ref(false)
const dHover = ref(true)
const dTemp = ref(false)
const dSide = ref<'left' | 'right'>('left')
const dNav = ref('Inicio')
const codeDrawer = `<!-- Se abre solo en escritorio y se oculta solo en móvil (< 960px). -->
<AuNavDrawer v-model="drawer" v-model:rail="rail" expand-on-hover>
  <template #prepend>…logo…</template>
  <AuNav :sections="sections" />   <!-- se pliega sola en modo rail -->
  <template #append="{ temporary }">
    <AuButton v-if="!temporary" icon-only :icon="rail ? 'chevron-right' : 'chevron-left'" @click="rail = !rail" />
  </template>
</AuNavDrawer>

<script setup>
const drawer = ref(null)   // null: decide según la pantalla
const rail = ref(false)
<\/script>

<!-- Otras props: temporary, permanent, location="right", width, rail-width,
     mobile-breakpoint="lg" | 1100, scrim, absolute, floating, touchless. -->`
const page = ref(3)
const page2 = ref(1)
const step = ref(1)
const vstep = ref(2)
const wstep = ref(0)
const dstep = ref(1)
const repo = ref('acme/api')
const plan2 = ref('team')

const sections = [
  { items: [
    { label: 'Inicio', icon: 'home' as const },
    { label: 'Bandeja', icon: 'inbox' as const, badge: 12 },
    { label: 'Calendario', icon: 'calendar' as const },
  ] },
  { title: 'Espacio de trabajo', items: [
    { label: 'Proyectos', icon: 'folder' as const, children: [{ label: 'aura-ui', badge: 3 }, { label: 'api-server' }, { label: 'web-app' }] },
    { label: 'Equipo', icon: 'users' as const },
    { label: 'Informes', icon: 'chart' as const },
  ] },
  { title: 'Cuenta', items: [{ label: 'Ajustes', icon: 'settings' as const }, { label: 'Ayuda', icon: 'help' as const }] },
]
function closeTab(v: string) {
  editorTabs.value = editorTabs.value.filter((t) => t.value !== v)
  if (editorTab.value === v) editorTab.value = editorTabs.value[0]?.value ?? ''
}
const codeTabsColor = `<AuTabs v-model="tab" color="primary" slider-color="primary" :items="items" />
<AuTabs v-model="tab" color="brand" base-color="neutral" slider-color="brand" :items="items" />
<AuTabs v-model="tool" variant="tool" color="success" slider-color="success" :items="herramientas" />`
const codeTabs = `<AuTabs v-model="tab" :items="[
  { label: 'Resumen', value: 'overview' },
  { label: 'Despliegues', value: 'deploys' },
]">
  <template #overview>…</template>
  <template #deploys>…</template>
</AuTabs>`

const paletteToast = useToast()
const paletteOpen = ref(false)
const paletteItems = [
  { type: 'subheader' as const, title: 'Ir a' },
  { title: 'Botones', subtitle: 'Componentes', prependIcon: 'box' as const, to: '/botones', keywords: ['button'] },
  { title: 'Tablas', subtitle: 'Componentes', prependIcon: 'grid' as const, to: '/tablas', keywords: ['table', 'datatable'] },
  { title: 'Temas', subtitle: 'Fundamentos', prependIcon: 'palette' as const, to: '/temas' },
  { type: 'divider' as const },
  { type: 'subheader' as const, title: 'Acciones' },
  { title: 'Nuevo proyecto', prependIcon: 'plus' as const, hotkey: 'ctrl+n', onClick: () => paletteToast.success('Proyecto creado') },
  { title: 'Desplegar a producción', prependIcon: 'upload' as const, hotkey: 'ctrl+shift+d', onClick: () => paletteToast.info('Despliegue en cola') },
  { title: 'Cerrar sesión', prependIcon: 'logout' as const, onClick: () => paletteToast.warning('Sesión cerrada (de mentira)') },
]
const codePalette = `<AuCommandPalette v-model="open" hotkey="meta+k" :items="[
  { type: 'subheader', title: 'Ir a' },
  { title: 'Botones', subtitle: 'Componentes', prependIcon: 'box', to: '/botones' },
  { type: 'divider' },
  { title: 'Nuevo proyecto', prependIcon: 'plus', hotkey: 'ctrl+n', onClick: crear },
]">
  <template #activator="{ props }"><AuButton v-bind="props">Abrir paleta</AuButton></template>
</AuCommandPalette>`
</script>

<template>
  <DocPage
    category="Componentes"
    title="Navegación"
    description="Moverse entre vistas y entender dónde se está: pestañas, navegación lateral, ruta, paginación, pasos y cabecera de página."
    :components="['AuTabs', 'AuNav', 'AuNavDrawer', 'AuBreadcrumbs', 'AuPagination', 'AuStepper', 'AuPageHeader']"
    :primitives="['TabsRoot', 'TabsItem', 'PaginationRoot']"
    :dos="['Pestañas para vistas hermanas del mismo objeto.', 'Ruta (breadcrumbs) desde el segundo nivel de profundidad.', 'Paginación con resumen «1–25 de 340» en tablas.']"
    :donts="['No uses pestañas para pasos secuenciales: usa stepper.', 'No pongas más de ~7 pestañas; agrupa o usa navegación lateral.', 'No escondas la navegación principal detrás de un menú en escritorio.']"
  >
    <Example title="Pestañas de página" description="Vistas de un mismo objeto. Teclado: flechas para moverse." :code="codeTabs" column>
      <AuTabs v-model="tab" variant="editor" :items="[{ label: 'Resumen', value: 'overview' }, { label: 'Despliegues', value: 'deploys' }, { label: 'Variables', value: 'vars' }, { label: 'Ajustes', value: 'settings' }]">
        <template #overview><p class="nv-panel">Estado general del servicio, métricas y actividad.</p></template>
        <template #deploys><p class="nv-panel">Historial de despliegues.</p></template>
        <template #vars><p class="nv-panel">Variables de entorno.</p></template>
        <template #settings><p class="nv-panel">Ajustes del servicio.</p></template>
      </AuTabs>
    </Example>

    <Example title="Colores de las pestañas" description="color pinta la pestaña elegida, base-color las demás y slider-color el indicador que se desliza (en tool, una versión suave del color). Sin ellos, el aspecto de siempre." :code="codeTabsColor" column>
      <AuTabs v-model="tab" color="primary" slider-color="primary" :items="[{ label: 'Resumen', value: 'overview' }, { label: 'Despliegues', value: 'deploys' }, { label: 'Variables', value: 'vars' }]" />
      <AuTabs v-model="tab" color="brand" base-color="neutral" slider-color="brand" :items="[{ label: 'Resumen', value: 'overview' }, { label: 'Despliegues', value: 'deploys' }, { label: 'Variables', value: 'vars' }]" />
      <AuTabs v-model="tool" variant="tool" color="success" slider-color="success" :items="[{ label: 'Problemas', value: 'problems', icon: 'warning' }, { label: 'Terminal', value: 'terminal', icon: 'terminal' }, { label: 'Logs', value: 'logs', icon: 'file-text' }]" />
    </Example>

    <Example title="Pestañas de editor" description="Archivos abiertos, cerrables, con indicador de cambios sin guardar." column>
      <AuTabs v-model="editorTab" :items="editorTabs" @close="closeTab">
        <template #a><pre class="nv-code">&lt;AuTable :columns="cols" :rows="rows" selectable /&gt;</pre></template>
        <template #b><pre class="nv-code">--au-accent: #3574f0;</pre></template>
        <template #c><pre class="nv-code">export const router = createRouter({ … })</pre></template>
      </AuTabs>
    </Example>

    <Example title="Pestañas de herramienta" description="Compactas, para paneles secundarios (problemas, terminal, logs)." column panel>
      <AuTabs v-model="tool" variant="tool" :items="[{ label: 'Problemas', value: 'problems', icon: 'warning' }, { label: 'Terminal', value: 'terminal', icon: 'terminal' }, { label: 'Logs', value: 'logs', icon: 'file-text' }]">
        <template #problems><p class="nv-panel">2 advertencias, 0 errores.</p></template>
        <template #terminal><pre class="nv-code">$ npm run build&#10;✓ built in 442ms</pre></template>
        <template #logs><p class="nv-panel">Sin logs nuevos.</p></template>
      </AuTabs>
    </Example>

    <Example title="Navegación lateral" description="Secciones, contadores, grupos plegables y modo colapsado." panel>
      <div class="nv-side" :class="{ 'nv-side--c': collapsed }">
        <AuNav v-model="nav" :sections="sections" :collapsed="collapsed" />
      </div>
      <div class="doc-stack">
        <span>Activo: <strong>{{ nav }}</strong></span>
        <AuButton size="sm" icon="sidebar" @click="collapsed = !collapsed">{{ collapsed ? 'Expandir' : 'Colapsar' }}</AuButton>
      </div>
    </Example>

    <Example
      title="Cajón de navegación"
      description="AuNavDrawer: cajón de navegación de la aplicación. Se puede ocultar, estrechar a iconos (rail) y desplegar al pasar el ratón; en móvil pasa solo a modo flotante (con velo, Esc, deslizar desde el borde y cierre al navegar)."
      :code="codeDrawer"
      column
    >
      <div class="nv-drawer-ctl">
        <AuSwitch v-model="dOpen" label="Visible" />
        <AuSwitch v-model="dRail" label="Rail" :disabled="dTemp" />
        <AuSwitch v-model="dHover" label="Expandir al pasar el ratón" :disabled="!dRail || dTemp" />
        <AuSwitch v-model="dTemp" label="Temporal (como en móvil)" />
        <AuSegmented v-model="dSide" size="sm" :options="[{ label: 'Izquierda', value: 'left' }, { label: 'Derecha', value: 'right' }]" />
      </div>
      <div class="nv-app" :class="{ 'nv-app--right': dSide === 'right' }">
        <AuNavDrawer
          :key="dSide"
          v-model="dOpen"
          v-model:rail="dRail"
          :expand-on-hover="dHover"
          :temporary="dTemp"
          :location="dSide"
          :permanent="!dTemp"
          absolute
          :width="220"
          class="nv-app__drawer"
        >
          <template #prepend>
            <div class="nv-app__brand"><span class="nv-app__logo">AU</span><span>Acme Cloud</span></div>
          </template>
          <AuNav v-model="dNav" :sections="sections.slice(0, 2)" />
        </AuNavDrawer>
        <div class="nv-app__main">
          <div class="nv-app__bar">
            <AuButton variant="text" size="sm" icon-only icon="menu" aria-label="Mostrar u ocultar menú" @click="dOpen = !dOpen" />
            <strong>{{ dNav }}</strong>
          </div>
          <p class="nv-panel">El contenido se desplaza para dejar sitio al cajón, salvo en modo temporal, donde el cajón flota encima.</p>
        </div>
      </div>
    </Example>

    <Example title="Ruta de navegación">
      <AuBreadcrumbs :items="[{ label: 'Inicio', to: '/', icon: 'home' }, { label: 'Proyectos', to: '/' }, { label: 'aura-ui', to: '/' }, { label: 'Ajustes' }]" />
    </Example>

    <Example title="Paginación" description="Con resumen de registros. Se adapta al número de páginas con elipsis." column>
      <AuPagination v-model="page" :total="340" :per-page="25" show-summary />
      <AuPagination v-model="page2" :total="40" :per-page="10" />
    </Example>

    <Example title="Pasos" description="Asistentes de varios pasos. Los completados se pueden revisitar." column>
      <AuStepper v-model="step" clickable :steps="[{ label: 'Cuenta' }, { label: 'Organización' }, { label: 'Facturación' }, { label: 'Confirmar' }]" />
      <div class="doc-row">
        <AuButton size="sm" :disabled="step === 0" @click="step--">Anterior</AuButton>
        <AuButton size="sm" color="primary" :disabled="step === 3" @click="step++">Siguiente</AuButton>
      </div>
      <AuStepper v-model="vstep" vertical :steps="[{ label: 'Repositorio conectado', description: 'github.com/acme/api' }, { label: 'Build', description: '1 m 12 s' }, { label: 'Tests', description: '2 fallidos', error: true }, { label: 'Despliegue' }]" />
    </Example>

    <Example title="Pasos con contenido" description="Con slots item.1, item.2… el stepper muestra el contenido del paso actual y la fila Anterior / Siguiente. alt-labels pone el texto bajo el círculo; non-linear deja saltar a cualquier paso." column>
      <AuStepper v-model="wstep" alt-labels non-linear :items="[{ title: 'Cuenta', subtitle: 'Datos básicos' }, { title: 'Plan' }, { title: 'Confirmar', icon: 'check' }]">
        <template #item.1><AuTextField v-model="repo" label="Organización" style="max-width: 320px" /></template>
        <template #item.2><AuRadioGroup v-model="plan2" :options="[{ label: 'Gratis', value: 'free' }, { label: 'Equipo', value: 'team' }, { label: 'Empresa', value: 'ent' }]" horizontal /></template>
        <template #item.3><AuBanner type="success" :text="`${repo} con plan ${plan2}. Todo listo.`" /></template>
      </AuStepper>
    </Example>

    <Example title="Pasos verticales" description="AuStepperVertical (o AuStepper vertical): cada paso despliega su contenido y sus acciones. editable muestra un lápiz en los hechos y deja reabrirlos; el slot actions cambia los botones." column>
      <AuStepperVertical v-model="dstep" editable :items="[{ title: 'Repositorio', subtitle: repo }, { title: 'Build' }, { title: 'Desplegar' }]" style="max-width: 520px">
        <template #item.1><AuTextField v-model="repo" label="Repositorio" /></template>
        <template #item.2><span class="doc-muted">Comando: <code>pnpm build</code> · salida en <code>dist/</code></span></template>
        <template #item.3><span class="doc-muted">Se desplegará <code>{{ repo }}</code> en producción.</span></template>
        <template #actions="{ prev, next, first, last }">
          <AuButton size="sm" variant="text" :disabled="first" @click="prev">Atrás</AuButton>
          <AuButton v-if="!last" size="sm" color="primary" @click="next">Continuar</AuButton>
          <AuButton v-else size="sm" color="success" icon="zap">Desplegar</AuButton>
        </template>
      </AuStepperVertical>
    </Example>

    <Example title="Cabecera de página" description="Ruta, título con estado, descripción y acciones a la derecha." column>
      <AuPageHeader title="api-server" description="Servicio REST principal. Producción en eu-west." :breadcrumbs="[{ label: 'Proyectos', to: '/' }, { label: 'Backend', to: '/' }, { label: 'api-server' }]">
        <template #title-extra><AuBadge color="success">En línea</AuBadge></template>
        <template #actions>
          <AuButton icon="refresh">Reiniciar</AuButton>
          <AuButton color="primary" icon="upload">Desplegar</AuButton>
          <AuMenu icon="more" :items="[{ label: 'Duplicar' }, { label: 'Archivar' }, { type: 'separator' }, { label: 'Eliminar', danger: true }]" />
        </template>
      </AuPageHeader>
    </Example>
    <Example title="Paleta de comandos" description="Pulsa Ctrl+K (⌘K en Mac) o el botón. Escribe para filtrar; flechas, Intro y Esc. Las acciones pueden navegar (to/href) o ejecutar onClick." :code="codePalette">
      <AuCommandPalette v-model="paletteOpen" hotkey="meta+k" :items="paletteItems">
        <template #activator="{ props: act }">
          <AuButton v-bind="act" icon="command">Abrir paleta <AuKbd keys="Ctrl+K" style="margin-left: 6px" /></AuButton>
        </template>
      </AuCommandPalette>
    </Example>
  </DocPage>
</template>

<style>
.nv-drawer-ctl { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.nv-app { position: relative; display: flex; height: 320px; overflow: hidden; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); background: var(--au-bg-canvas); }
.nv-app--right { flex-direction: row-reverse; }
.nv-app__main { flex: 1; min-width: 0; }
.nv-app__bar { display: flex; align-items: center; gap: 8px; height: 40px; padding: 0 8px; border-bottom: 1px solid var(--au-border); background: var(--au-bg-panel); }
.nv-app__brand { display: flex; align-items: center; gap: 10px; height: 40px; padding: 0 16px; border-bottom: 1px solid var(--au-border); white-space: nowrap; font-weight: 600; }
.nv-app__logo { display: grid; place-items: center; flex: none; width: 24px; height: 24px; border-radius: var(--au-radius-md); background: var(--au-accent); color: var(--au-on-accent); font-size: 10px; font-weight: 700; }
.nv-panel { margin: 0; padding: 16px; color: var(--au-text-secondary); }
.nv-code { margin: 0; padding: 16px; font-size: var(--au-text-sm); }
.nv-side { width: 240px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); background: var(--au-bg-panel); transition: width var(--au-duration-slow) var(--au-ease-out); }
.nv-side--c { width: 52px; }
</style>
