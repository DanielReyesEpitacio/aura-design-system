<script setup lang="ts">
import { ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import {
  AuLayout, AuAppBar, AuAppBarNavIcon, AuNavDrawer, AuMain, AuFooter, AuNav,
  AuContainer, AuRow, AuCol, AuSpacer, AuButton, AuSegmented, AuSwitch,
} from '../../../components'

const drawer = ref<boolean | null>(true)
const rail = ref(false)
const right = ref(false)
const footer = ref(true)
const drawerFirst = ref('bar')

const navItems = [{ items: [
  { label: 'Inicio', icon: 'home' as const },
  { label: 'Proyectos', icon: 'folder' as const },
  { label: 'Equipo', icon: 'users' as const },
  { label: 'Ajustes', icon: 'settings' as const },
] }]

const codeApp = `
<AuApp>
  <AuAppBar title="Acme Cloud">
    <template #prepend><AuAppBarNavIcon @click="drawer = !drawer" /></template>
    <template #append><AuButton variant="text" icon-only icon="bell" /></template>
  </AuAppBar>

  <AuNavDrawer v-model="drawer" v-model:rail="rail" expand-on-hover>
    <AuNav :sections="sections" />
  </AuNavDrawer>

  <AuMain>
    <AuContainer>
      <RouterView />
    </AuContainer>
  </AuMain>

  <AuFooter app>© 2026 Acme</AuFooter>
</AuApp>`

const codeLayout = `
<!-- Igual que AuApp pero dentro de un contenedor: todo se coloca con position: absolute -->
<AuLayout style="height: 360px">
  <AuNavDrawer v-if="drawerFirst" v-model="drawer" />   <!-- ocupa todo el alto -->
  <AuAppBar title="Panel" />                            <!-- se mete al lado del cajón -->
  <AuMain scrollable>…</AuMain>
  <AuFooter app>…</AuFooter>
</AuLayout>

<!-- O fuerza el orden sin cambiar el marcado -->
<AuAppBar :order="-1" />`

const codeBasic = `
<AuContainer>
  <AuRow>
    <AuCol>1 de 3</AuCol>
    <AuCol>2 de 3</AuCol>
    <AuCol>3 de 3</AuCol>
  </AuRow>
</AuContainer>`

const codeResponsive = `
<AuRow>
  <AuCol v-for="n in 6" :key="n" cols="12" sm="6" md="4" lg="2">
    Columna {{ n }}
  </AuCol>
</AuRow>`

const codeSizing = `
<AuRow>
  <AuCol cols="auto">auto</AuCol>
  <AuCol>reparte el resto</AuCol>
  <AuCol cols="3">3</AuCol>
</AuRow>
<AuRow>
  <AuCol md="4" offset-md="4">centrada desde md</AuCol>
</AuRow>
<AuRow>
  <AuCol order="last">1.ª en el código</AuCol>
  <AuCol>2.ª</AuCol>
  <AuCol order="first">3.ª en el código</AuCol>
</AuRow>`

const codeAlign = `
<AuRow align="center" justify="space-between" style="height: 120px">
  <AuCol cols="3">…</AuCol>
  <AuCol cols="3" align-self="start">…</AuCol>
  <AuCol cols="3">…</AuCol>
</AuRow>

<AuRow justify="center" justify-md="end">…</AuRow>  <!-- responsivo -->`

const codeGutters = `
<AuRow>…</AuRow>              <!-- 8px por lado (16px entre columnas) -->
<AuRow dense>…</AuRow>        <!-- 4px por lado -->
<AuRow no-gutters>…</AuRow>   <!-- sin medianil -->

/* Ajustable para toda la app */
:root { --au-grid-gutter: 12px; --au-container-padding: 24px; }`

const codeSpacer = `
<div style="display: flex">
  <AuButton>Cancelar</AuButton>
  <AuSpacer />
  <AuButton color="primary">Guardar</AuButton>
</div>`
</script>

<template>
  <DocPage
    category="Fundamentos"
    title="Layout y rejilla"
    description="La misma API de Vuetify para montar la aplicación (AuApp, AuAppBar, AuNavDrawer, AuMain, AuFooter) y la rejilla flex de 12 columnas (AuContainer, AuRow, AuCol, AuSpacer), con el espaciado y las superficies de Aura."
    :components="['AuApp', 'AuLayout', 'AuMain', 'AuAppBar', 'AuAppBarNavIcon', 'AuAppBarTitle', 'AuNavDrawer', 'AuFooter', 'AuContainer', 'AuRow', 'AuCol', 'AuSpacer']"
    :dos="[
      'Pon AuApp una sola vez en la raíz y dentro AuAppBar, AuNavDrawer y AuMain.',
      'Envuelve el contenido de cada página en AuContainer (o fluid para tablas y tableros).',
      'Piensa la rejilla desde móvil: cols=12 y añade sm/md/lg según crece.',
      'Usa dense en formularios y paneles densos; no-gutters para pegar tarjetas.',
    ]"
    :donts="[
      'No metas AuRow sin AuCol: los medianiles negativos se salen del contenedor.',
      'No uses márgenes propios para separar columnas; cambia --au-grid-gutter.',
      'No anides AuApp; para una app dentro de otra usa AuLayout.',
    ]"
  >
    <h2 class="doc__h2">Layout de la aplicación</h2>

    <Example
      title="Estructura"
      description="Cada pieza ocupa un borde y AuMain recibe el hueco que queda. Prueba el menú, el rail, el lado y el orden: el contenido se reajusta animado. En móvil el cajón pasa solo a temporal."
      :code="codeApp"
      column
    >
      <div class="lay-controls">
        <AuButton size="sm" variant="outlined" @click="drawer = !drawer">{{ drawer ? 'Ocultar' : 'Mostrar' }} cajón</AuButton>
        <AuSwitch v-model="rail" label="Rail" />
        <AuSwitch v-model="right" label="A la derecha" />
        <AuSwitch v-model="footer" label="Pie (app)" />
        <AuSegmented v-model="drawerFirst" :options="[{ value: 'bar', label: 'Barra primero' }, { value: 'drawer', label: 'Cajón primero' }]" />
      </div>
      <AuLayout class="lay-demo">
        <AuNavDrawer
          :key="right ? 'r' : 'l'"
          v-model="drawer"
          v-model:rail="rail"
          expand-on-hover
          :location="right ? 'right' : 'left'"
          :order="drawerFirst === 'drawer' ? -1 : 0"
          :width="200"
        >
          <AuNav :sections="navItems" />
        </AuNavDrawer>
        <AuAppBar title="Acme Cloud" :order="drawerFirst === 'drawer' ? 0 : -1">
          <template #prepend><AuAppBarNavIcon @click="drawer = !drawer" /></template>
          <template #append>
            <AuButton variant="text" icon-only icon="search" aria-label="Buscar" />
            <AuButton variant="text" icon-only icon="bell" aria-label="Notificaciones" />
          </template>
        </AuAppBar>
        <AuMain scrollable>
          <AuContainer fluid>
            <AuRow>
              <AuCol v-for="n in 6" :key="n" cols="12" sm="6" md="4">
                <div class="lay-box lay-box--tall">Tarjeta {{ n }}</div>
              </AuCol>
            </AuRow>
          </AuContainer>
        </AuMain>
        <AuFooter v-if="footer" app>
          <span>© 2026 Acme</span><AuSpacer /><span>v1.4.0</span>
        </AuFooter>
      </AuLayout>
    </Example>

    <Example
      title="Orden y layout anidado"
      description="Lo que se registra antes ocupa el borde completo; los siguientes se meten en el hueco. Cambia el orden con la prop order sin tocar el marcado. AuLayout hace lo mismo dentro de un contenedor."
      :code="codeLayout"
    />

    <h2 class="doc__h2">Rejilla</h2>

    <Example title="Columnas iguales" description="Sin tamaño, las columnas se reparten el ancho a partes iguales." :code="codeBasic" column>
      <AuRow>
        <AuCol v-for="n in 3" :key="n"><div class="lay-box">{{ n }} de 3</div></AuCol>
      </AuRow>
    </Example>

    <Example
      title="Responsiva"
      description="cols para todos los anchos y sm (600px), md (960px), lg (1280px), xl (1920px) y xxl (2560px) desde ese ancho en adelante. Redimensiona la ventana."
      :code="codeResponsive"
      column
    >
      <AuRow>
        <AuCol v-for="n in 6" :key="n" cols="12" sm="6" md="4" lg="2"><div class="lay-box">Columna {{ n }}</div></AuCol>
      </AuRow>
    </Example>

    <Example title="Tamaño, desplazamiento y orden" description="auto se ajusta a su contenido; offset deja columnas libres delante; order cambia el orden visual." :code="codeSizing" column>
      <AuRow>
        <AuCol cols="auto"><div class="lay-box">auto</div></AuCol>
        <AuCol><div class="lay-box">reparte el resto</div></AuCol>
        <AuCol cols="3"><div class="lay-box">3</div></AuCol>
      </AuRow>
      <AuRow>
        <AuCol md="4" offset-md="4"><div class="lay-box">centrada desde md</div></AuCol>
      </AuRow>
      <AuRow>
        <AuCol order="last"><div class="lay-box">1.ª en el código</div></AuCol>
        <AuCol><div class="lay-box">2.ª</div></AuCol>
        <AuCol order="first"><div class="lay-box">3.ª en el código</div></AuCol>
      </AuRow>
    </Example>

    <Example title="Alineación" description="align y justify en la fila (con sufijo de punto de corte) y align-self en la columna." :code="codeAlign" column>
      <AuRow align="center" justify="space-between" class="lay-tall">
        <AuCol cols="3"><div class="lay-box">center</div></AuCol>
        <AuCol cols="3" align-self="start"><div class="lay-box">align-self start</div></AuCol>
        <AuCol cols="3"><div class="lay-box">center</div></AuCol>
      </AuRow>
    </Example>

    <Example title="Medianiles" description="Salen de --au-grid-gutter (8px) y --au-grid-gutter-dense (4px), así que se ajustan para toda la app desde CSS." :code="codeGutters" column>
      <AuRow><AuCol v-for="n in 4" :key="n"><div class="lay-box">normal</div></AuCol></AuRow>
      <AuRow dense><AuCol v-for="n in 4" :key="n"><div class="lay-box">dense</div></AuCol></AuRow>
      <AuRow no-gutters><AuCol v-for="n in 4" :key="n"><div class="lay-box lay-box--flush">no-gutters</div></AuCol></AuRow>
    </Example>

    <Example title="Spacer" description="Empuja lo que va detrás al final de un contenedor flex." :code="codeSpacer" column>
      <div class="lay-spacer">
        <AuButton variant="outlined">Cancelar</AuButton>
        <AuSpacer />
        <AuButton color="primary">Guardar</AuButton>
      </div>
    </Example>
  </DocPage>
</template>

<style>
.lay-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.lay-demo { height: 380px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); background: var(--au-bg-canvas); }
.lay-box {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 8px 12px;
  border: 1px solid var(--au-info-border);
  border-radius: var(--au-radius-md);
  background: var(--au-accent-subtle);
  color: var(--au-text);
  font-size: var(--au-text-sm);
  white-space: nowrap;
}
.lay-box--tall { min-height: 96px; }
.lay-box--flush { border-radius: 0; }
.lay-tall { height: 120px; margin-top: 0; margin-bottom: 0; border: 1px dashed var(--au-border-strong); border-radius: var(--au-radius-md); }
.lay-spacer { display: flex; align-items: center; gap: 8px; }
</style>
