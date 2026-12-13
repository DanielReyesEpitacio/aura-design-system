<script setup lang="ts">
import { computed, ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import { AuMenu, AuContextMenu, AuButton, AuAvatar, AuIcon, useToast, type MenuEntry } from '../../../components'

const toast = useToast()
const done = (label: string) => () => toast.info(label)

const fileMenu: MenuEntry[] = [
  { label: 'Nuevo archivo', icon: 'file', shortcut: 'Ctrl+N', onSelect: done('Nuevo archivo') },
  { label: 'Abrir…', icon: 'folder', shortcut: 'Ctrl+O', onSelect: done('Abrir') },
  { label: 'Abrir reciente', icon: 'clock', children: [
    { label: 'aura-ui', onSelect: done('aura-ui') },
    { label: 'api-server', onSelect: done('api-server') },
    { type: 'separator' },
    { label: 'Limpiar lista', onSelect: done('Lista limpiada') },
  ] },
  { type: 'separator' },
  { label: 'Guardar', shortcut: 'Ctrl+S', onSelect: done('Guardado') },
  { label: 'Exportar', icon: 'download', children: [
    { label: 'Como PDF', onSelect: done('PDF') },
    { label: 'Como CSV', onSelect: done('CSV') },
  ] },
  { type: 'separator' },
  { label: 'Cerrar proyecto', disabled: true },
]

const showGrid = ref(true)
const showMinimap = ref(false)
const viewMenu = computed<MenuEntry[]>(() => [
  { type: 'label', label: 'Apariencia' },
  { type: 'checkbox', label: 'Mostrar cuadrícula', checked: showGrid.value, onToggle: (v) => (showGrid.value = v) },
  { type: 'checkbox', label: 'Mostrar minimapa', checked: showMinimap.value, onToggle: (v) => (showMinimap.value = v) },
  { type: 'separator' },
  { label: 'Pantalla completa', icon: 'external', shortcut: 'F11' },
])

const rowMenu: MenuEntry[] = [
  { label: 'Ver detalle', icon: 'eye', onSelect: done('Ver detalle') },
  { label: 'Editar', icon: 'edit', shortcut: 'E', onSelect: done('Editar') },
  { label: 'Duplicar', icon: 'copy', shortcut: 'Ctrl+D', onSelect: done('Duplicado') },
  { label: 'Copiar enlace', icon: 'link', onSelect: done('Enlace copiado') },
  { type: 'separator' },
  { label: 'Eliminar', icon: 'trash', danger: true, shortcut: 'Supr', onSelect: done('Eliminado') },
]
const userMenu: MenuEntry[] = [
  { type: 'label', label: 'ana.garcia@ejemplo.com' },
  { label: 'Mi perfil', icon: 'user' },
  { label: 'Ajustes', icon: 'settings', shortcut: 'Ctrl+,' },
  { label: 'Atajos de teclado', icon: 'help', shortcut: '?' },
  { type: 'separator' },
  { label: 'Cerrar sesión', icon: 'logout' },
]

const codeMenu = `const items: MenuEntry[] = [
  { label: 'Nuevo archivo', icon: 'file', shortcut: 'Ctrl+N', onSelect: () => … },
  { label: 'Abrir reciente', children: [ { label: 'aura-ui' } ] },
  { type: 'separator' },
  { type: 'checkbox', label: 'Mostrar cuadrícula', checked: grid, onToggle: v => grid = v },
  { label: 'Eliminar', icon: 'trash', danger: true },
]

<AuMenu label="Archivo" :items="items" />`
</script>

<template>
  <DocPage
    category="Componentes"
    title="Menús"
    description="Listas de acciones que aparecen bajo demanda. Admiten iconos, atajos, submenús, casillas, separadores y acciones destructivas. Navegación completa con teclado: flechas, Enter, Esc y escribir para saltar."
    :components="['AuMenu', 'AuContextMenu']"
    :primitives="['MenuRoot', 'MenuContent', 'MenuItem', 'MenuSub', 'MenuCheckboxItem', 'MenuContext']"
    :dos="['Agrupa con separadores; lo destructivo va al final.', 'Muestra atajos de teclado a la derecha.', 'Usa el menú contextual como atajo, nunca como única vía para una acción.']"
    :donts="['No anides más de un nivel de submenú.', 'No metas más de ~12 entradas sin agrupar.', 'No pongas formularios dentro de un menú (usa popover).']"
  >
    <Example title="Barra de menús" description="Menús de aplicación con submenús y atajos." :code="codeMenu" panel>
      <div class="mn-bar">
        <AuMenu label="Archivo" :chevron="false" :items="fileMenu" />
        <AuMenu label="Ver" :chevron="false" :items="viewMenu" />
        <AuMenu label="Ayuda" :chevron="false" :items="[{ label: 'Documentación', icon: 'external' }, { label: 'Novedades' }, { type: 'separator' }, { label: 'Acerca de Aura' }]" />
      </div>
    </Example>

    <Example title="Acciones de fila" description="El botón «⋯» al final de una fila o tarjeta.">
      <div class="mn-row">
        <AuIcon name="file-text" />
        <span style="flex: 1">Informe trimestral.pdf</span>
        <span class="doc-muted">2,4 MB</span>
        <AuMenu icon="more" :items="rowMenu" placement="bottom span-left" />
      </div>
    </Example>

    <Example title="Menú de usuario" description="Disparador personalizado en el slot activator.">
      <AuMenu :items="userMenu" placement="bottom span-left">
        <template #activator>
          <button type="button" class="mn-user"><AuAvatar name="Ana García" :size="24" status="online" /> Ana García <AuIcon name="chevron-down" :size="14" /></button>
        </template>
      </AuMenu>
    </Example>

    <Example title="Menú contextual" description="Clic derecho sobre el área. Ideal para árboles, tablas y lienzos.">
      <AuContextMenu :items="rowMenu">
        <div class="mn-ctx">
          <AuIcon name="grid" :size="20" />
          Haz clic derecho aquí
        </div>
      </AuContextMenu>
    </Example>

    <Example title="Con botón" description="Cualquier AuButton puede abrir un menú.">
      <AuMenu :items="[{ label: 'Proyecto vacío', icon: 'file' }, { label: 'Desde plantilla', icon: 'layers' }, { label: 'Importar desde Git', icon: 'branch' }]">
        <template #activator><AuButton color="primary" icon="plus">Nuevo <AuIcon name="chevron-down" :size="14" /></AuButton></template>
      </AuMenu>
    </Example>
  </DocPage>
</template>

<style>
.mn-bar { display: flex; gap: 2px; padding: 2px; border-radius: var(--au-radius-md); background: var(--au-bg-canvas); border: 1px solid var(--au-border-strong); }
.mn-row { display: flex; align-items: center; gap: 10px; width: 100%; max-width: 480px; height: 40px; padding: 0 6px 0 12px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); }
.mn-row > .au-icon { color: var(--au-icon); }
.mn-user { display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 8px 0 4px; border: 0; border-radius: var(--au-radius-md); background: none; cursor: pointer; }
.mn-user:hover { background: var(--au-bg-hover); }
.mn-ctx { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; width: 100%; min-width: 320px; height: 140px; border: 1px dashed var(--au-border-control); border-radius: var(--au-radius-lg); color: var(--au-text-secondary); user-select: none; }
</style>
