<script setup lang="ts">
import { ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import { AuTree, AuAccordion, AuProperties, AuBadge, AuAvatar, AuIcon } from '../../../components'
import { projectTree } from '../../mock'

const treeSel = ref('AuTable')
const expanded = ref(['src', 'components'])
const acc = ref<string[]>(['general'])

</script>

<template>
  <DocPage
    category="Componentes"
    title="Árboles y propiedades"
    description="Jerarquías, secciones plegables y pares clave–valor. El árbol se maneja con flechas como en un IDE. Para tablas, ve a la página Tablas."
    :components="['AuTree', 'AuAccordion', 'AuProperties']"
    :primitives="['ExpansionPanelGroup']"
    :dos="['Árbol para jerarquías navegables (archivos, organización).', 'Acordeón para contenido largo que se consulta por partes.', 'Propiedades en paneles de detalle.']"
    :donts="['No anides acordeones.', 'No uses un árbol para menos de dos niveles: usa una lista.']"
  >
    <Example title="Árbol" description="Haz clic en el árbol y usa ↑ ↓ para moverte, → para expandir y ← para contraer." panel>
      <div class="dd-tree"><AuTree v-model="treeSel" v-model:expanded="expanded" :nodes="projectTree" label="Proyecto" /></div>
      <span class="doc-muted">Seleccionado: <code>{{ treeSel }}</code></span>
    </Example>

    <Example title="Acordeón" description="Agrupa contenido largo en secciones plegables; varias pueden estar abiertas." column>
      <AuAccordion v-model="acc" multiple :items="[{ title: 'General', value: 'general', icon: 'settings', subtitle: '4 ajustes' }, { title: 'Seguridad', value: 'security', icon: 'lock' }, { title: 'Integraciones', value: 'integrations', icon: 'link', subtitle: '2 activas' }, { title: 'Facturación', value: 'billing', icon: 'card', disabled: true }]">
        <template #general>Nombre, zona horaria, idioma y formato de fecha del espacio de trabajo.</template>
        <template #security>Doble factor obligatorio, duración de la sesión y lista de IP permitidas.</template>
        <template #integrations>Conectado con el repositorio y con el canal de alertas.</template>
      </AuAccordion>
    </Example>

    <Example title="Propiedades" description="Pares clave–valor en paneles de detalle; valores ricos por slot.">
      <div style="width: 100%; max-width: 520px">
        <AuProperties :items="[{ key: 'status', label: 'Estado' }, { key: 'id', label: 'ID', value: 'svc_01HF8Z2K', mono: true }, { key: 'owner', label: 'Responsable' }, { key: 'created', label: 'Creado', value: '3 sep 2026, 10:42' }, { key: 'url', label: 'URL' }]">
          <template #value-status><AuBadge color="success">En línea</AuBadge></template>
          <template #value-owner><span class="dd-person"><AuAvatar name="Lucía Ruiz" :size="20" /> Lucía Ruiz</span></template>
          <template #value-url><a class="dd-link" href="#">api.ejemplo.com <AuIcon name="external" :size="12" /></a></template>
        </AuProperties>
      </div>
    </Example>
  </DocPage>
</template>

<style>
.dd-toolbar { display: flex; align-items: center; gap: 8px; min-height: 32px; }
.dd-foot { display: flex; justify-content: flex-end; }
.dd-person { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
.dd-person > span { display: flex; flex-direction: column; min-width: 0; line-height: 1.25; }
.dd-name { overflow: hidden; text-overflow: ellipsis; }
.dd-mail { font-size: var(--au-text-xs); color: var(--au-text-secondary); overflow: hidden; text-overflow: ellipsis; }
.au-table--compact .dd-mail { display: none; }
.dd-svc { display: inline-flex; align-items: center; gap: 8px; }
.dd-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--au-success); }
.dd-dot[data-s='warning'] { background: var(--au-warning); }
.dd-dot[data-s='down'] { background: var(--au-error); }
.dd-tree { width: 280px; padding: 4px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); background: var(--au-bg-panel); }
.dd-link { display: inline-flex; align-items: center; gap: 4px; color: var(--au-text-link); text-decoration: none; }
</style>
