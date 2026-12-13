<script setup lang="ts">
import { reactive, ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import {
  AuDialog, AuAlertDialog, AuDrawer, AuPopover, AuTooltip, AuButton, AuTextField, AuSelect, AuCheckbox,
  AuProperties, AuBadge, AuAvatar, AuTag, AuKbd, AuSwitch, AuTextarea, useToast,
} from '../../../components'

const toast = useToast()
const dlg = ref(false)
const form = reactive({ name: '', template: 'blank', private: true })
const confirm = ref(false)
const warn = ref(false)
const drawer = ref(false)
const drawerLeft = ref(false)
const filters = reactive({ active: true, invited: false, suspended: false })

const codeDialog = `<AuDialog v-model="open" title="Nuevo proyecto" description="…">
  <AuTextField v-model="name" label="Nombre" />
  <template #footer="{ close }">
    <AuButton @click="close">Cancelar</AuButton>
    <AuButton color="primary" @click="create">Crear</AuButton>
  </template>
</AuDialog>`
const codeAlert = `<AuAlertDialog
  v-model="confirm"
  title="¿Eliminar «api-client»?"
  description="Se eliminarán 24 archivos. No se puede deshacer."
  confirm-text="Eliminar"
  @confirm="remove"
/>`
</script>

<template>
  <DocPage
    category="Componentes"
    title="Diálogos y paneles"
    description="Capas que se superponen al contenido. Diálogo para tareas cortas que bloquean; confirmación para acciones irreversibles; drawer para detalles y edición sin perder el contexto; popover para controles rápidos; tooltip para nombrar y explicar."
    :components="['AuDialog', 'AuAlertDialog', 'AuDrawer', 'AuPopover', 'AuTooltip']"
    :primitives="['DialogRoot', 'AlertDialogRoot', 'PopoverRoot', 'TooltipRoot']"
    :dos="['Título que describa la tarea («Nuevo proyecto»), no «Atención».', 'En confirmaciones, el botón repite el verbo: «Eliminar», no «Aceptar».', 'Esc y clic fuera cierran diálogos y drawers (salvo confirmaciones).']"
    :donts="['No abras un diálogo desde otro diálogo.', 'No pongas información esencial sólo en un tooltip.', 'No uses diálogos para mensajes de éxito: usa un toast.']"
  >
    <Example title="Diálogo con formulario" description="El foco entra al abrir y vuelve al disparador al cerrar." :code="codeDialog">
      <AuButton color="primary" icon="plus" @click="dlg = true">Nuevo proyecto…</AuButton>
      <AuDialog v-model="dlg" title="Nuevo proyecto" description="Los proyectos agrupan servicios, entornos y miembros." :width="480">
        <AuTextField v-model="form.name" label="Nombre" placeholder="mi-proyecto" />
        <AuSelect v-model="form.template" label="Plantilla" :options="[{ label: 'Vacío', value: 'blank' }, { label: 'API REST', value: 'api' }, { label: 'Sitio estático', value: 'static' }]" />
        <AuCheckbox v-model="form.private" label="Proyecto privado" />
        <template #footer="{ close }">
          <AuButton @click="close">Cancelar</AuButton>
          <AuButton color="primary" @click="close(); toast.success('Proyecto creado', form.name || 'mi-proyecto')">Crear</AuButton>
        </template>
      </AuDialog>
    </Example>

    <Example title="Confirmación" description="AlertDialog: no se cierra al hacer clic fuera. Tonos peligro y advertencia." :code="codeAlert">
      <AuButton color="error" icon="trash" @click="confirm = true">Eliminar módulo…</AuButton>
      <AuButton @click="warn = true">Cambiar de plan…</AuButton>
      <AuAlertDialog v-model="confirm" title="¿Eliminar el módulo «api-client»?" description="Se eliminarán 24 archivos y su historial. Esta acción no se puede deshacer." confirm-text="Eliminar" @confirm="toast.error('Módulo eliminado', 'api-client')" />
      <AuAlertDialog v-model="warn" type="warning" title="¿Bajar al plan Gratis?" description="Perderás acceso a 3 proyectos y al historial de más de 7 días." confirm-text="Cambiar plan" @confirm="toast.warning('Plan cambiado')" />
    </Example>

    <Example title="Drawer de detalle" description="Muestra o edita un registro sin salir de la lista. Ancho fijo, desde la derecha o la izquierda.">
      <AuButton icon="eye" @click="drawer = true">Ver detalle del usuario</AuButton>
      <AuButton icon="filter" @click="drawerLeft = true">Filtros avanzados</AuButton>
      <AuDrawer v-model="drawer" title="Lucía Ruiz">
        <div class="ov-user"><AuAvatar name="Lucía Ruiz" :size="48" status="online" /><div><strong>Lucía Ruiz</strong><div class="doc-muted">lucia.ruiz@ejemplo.com</div></div></div>
        <AuProperties :items="[{ key: 'role', label: 'Rol' }, { key: 'team', label: 'Equipo', value: 'Plataforma' }, { key: 'id', label: 'ID', value: 'usr_8f2a91', mono: true }, { key: 'since', label: 'Miembro desde', value: '14 mar 2024' }, { key: 'mfa', label: 'Doble factor' }]">
          <template #value-role><AuBadge color="primary">Admin</AuBadge></template>
          <template #value-mfa><AuBadge color="success">Activado</AuBadge></template>
        </AuProperties>
        <AuTextarea label="Notas" :rows="3" />
        <template #footer="{ close }">
          <AuButton color="error" icon="trash">Suspender</AuButton>
          <span style="flex: 1" />
          <AuButton @click="close">Cerrar</AuButton>
          <AuButton color="primary" @click="close">Guardar</AuButton>
        </template>
      </AuDrawer>
      <AuDrawer v-model="drawerLeft" title="Filtros" side="left" :width="320">
        <AuCheckbox v-model="filters.active" label="Activos" />
        <AuCheckbox v-model="filters.invited" label="Invitados" />
        <AuCheckbox v-model="filters.suspended" label="Suspendidos" />
        <template #footer="{ close }"><AuButton @click="close">Aplicar</AuButton></template>
      </AuDrawer>
    </Example>

    <Example title="Popover" description="Controles rápidos anclados a un botón: filtros, columnas visibles, compartir.">
      <AuPopover title="Columnas visibles" :width="220">
        <template #activator><AuButton icon="grid">Columnas</AuButton></template>
        <AuCheckbox :model-value="true" label="Nombre" disabled />
        <AuCheckbox :model-value="true" label="Correo" />
        <AuCheckbox :model-value="false" label="Equipo" />
        <AuCheckbox :model-value="true" label="Último acceso" />
      </AuPopover>
      <AuPopover title="Compartir" :width="320">
        <template #activator><AuButton icon="link">Compartir</AuButton></template>
        <template #default="{ close }">
          <AuTextField model-value="https://app.ejemplo.com/p/8f2a91" mono readonly />
          <AuSwitch :model-value="true" label="Cualquiera con el enlace puede ver" />
          <div class="doc-row" style="justify-content: flex-end"><AuButton color="primary" size="sm" icon="copy" @click="close(); toast.success('Enlace copiado')">Copiar enlace</AuButton></div>
        </template>
      </AuPopover>
    </Example>

    <Example title="Tooltip" description="Nombra controles de solo icono y muestra atajos. Aparece tras 400 ms; con foco de teclado también.">
      <AuTooltip text="Reformatear código" shortcut="Ctrl+Alt+L" placement="top"><AuButton variant="text" icon-only icon="type" aria-label="Reformatear" /></AuTooltip>
      <AuTooltip text="Copiar al portapapeles" placement="top"><AuButton variant="text" icon-only icon="copy" aria-label="Copiar" /></AuTooltip>
      <AuTooltip text="Se sincronizó hace 2 min" placement="right"><AuTag icon="refresh" dot="var(--au-success)">Sincronizado</AuTag></AuTooltip>
      <span class="doc-muted">Atajo inline: <AuKbd keys="Ctrl+K" /></span>
    </Example>
  </DocPage>
</template>

<style>
.ov-user { display: flex; align-items: center; gap: 12px; }
</style>
