<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import AppShell from './AppShell.vue'
import {
  AuPageHeader, AuButton, AuTextField, AuSelect, AuDataTable, AuBadge, AuAvatar, AuMenu, AuDrawer,
  AuAlertDialog, AuDialog, AuFormField, AuRadioGroup, AuSwitch, AuTag, AuEmptyState, AuTabs, AuProperties,
  AuCombobox, AuTextarea, useToast,
} from '../../../components'
import type { DataTableHeader, SortItem } from '../../../components'
import { users as seed, type User, type Role, type Status } from '../../mock'

const toast = useToast()
const rows = ref<User[]>(seed.map((u) => ({ ...u })))

/* filtros */
const q = ref('')
const role = ref<'all' | Role>('all')
const tab = ref<'all' | Status>('all')
const team = ref<string[]>([])
/* Orden y paginación los lleva AuDataTable (v-model:sort-by, v-model:page). */
const sortBy = ref<SortItem[]>([{ key: 'name', order: 'asc' }])
const page = ref(1)
const teams = [...new Set(seed.map((u) => u.team))]

/* La búsqueda de texto la hace la tabla (:search); aquí solo los filtros de facetas. */
const filtered = computed(() => rows.value.filter((u) =>
  (role.value === 'all' || u.role === role.value)
  && (tab.value === 'all' || u.status === tab.value)
  && (!team.value.length || team.value.includes(u.team))))
watch([q, role, tab, team], () => (page.value = 1))
const count = (s: Status) => rows.value.filter((u) => u.status === s).length
const activeFilters = computed(() => [
  ...(role.value !== 'all' ? [{ k: 'role', label: `Rol: ${role.value}` }] : []),
  ...team.value.map((t) => ({ k: `team:${t}`, label: `Equipo: ${t}` })),
])
function clearFilter(k: string) {
  if (k === 'role') role.value = 'all'
  else team.value = team.value.filter((t) => `team:${t}` !== k)
}
function clearAll() { q.value = ''; role.value = 'all'; team.value = [] }

/* selección y acciones masivas */
const selection = ref<unknown[]>([])
const bulkOpen = ref(false)
function bulkSuspend() {
  const ids = new Set(selection.value)
  rows.value.forEach((u) => ids.has(u.id) && (u.status = 'Suspendido'))
  toast.push({ title: `${ids.size} usuarios suspendidos`, type: 'neutral', action: { label: 'Deshacer', onClick: () => toast.info('Acción deshecha') } })
  selection.value = []
}

/* edición */
const drawer = ref(false)
const editing = ref<User | null>(null)
const form = reactive({ name: '', email: '', role: 'Lector' as Role, team: 'Producto', active: true, notes: '' })
const errors = reactive({ name: '', email: '' })
function openEdit(u: User | null) {
  editing.value = u
  Object.assign(form, u ? { name: u.name, email: u.email, role: u.role, team: u.team, active: u.status !== 'Suspendido', notes: '' } : { name: '', email: '', role: 'Lector', team: 'Producto', active: true, notes: '' })
  errors.name = errors.email = ''
  drawer.value = true
}
function save() {
  errors.name = form.name.trim() ? '' : 'El nombre es obligatorio.'
  errors.email = /^\S+@\S+\.\S+$/.test(form.email) ? '' : 'Introduce un correo válido.'
  if (errors.name || errors.email) return
  if (editing.value) {
    Object.assign(editing.value, { name: form.name, email: form.email, role: form.role, team: form.team, status: form.active ? (editing.value.status === 'Suspendido' ? 'Activo' : editing.value.status) : 'Suspendido' })
    toast.success('Usuario actualizado', form.name)
  } else {
    rows.value.unshift({ id: Date.now(), name: form.name, email: form.email, role: form.role, team: form.team, status: 'Invitado', lastSeen: 'Nunca', projects: 0 })
    toast.success('Invitación enviada', form.email)
  }
  drawer.value = false
}

/* detalle y borrado */
const detail = ref<User | null>(null)
const detailOpen = ref(false)
const detailTab = ref('info')
function openDetail(u: User) { detail.value = u; detailTab.value = 'info'; detailOpen.value = true }
const toDelete = ref<User | null>(null)
const deleteOpen = ref(false)
function askDelete(u: User) { toDelete.value = u; deleteOpen.value = true }
function doDelete() {
  const u = toDelete.value!
  rows.value = rows.value.filter((x) => x.id !== u.id)
  toast.success('Usuario eliminado', u.name)
}

const statusColor = (s: Status) => (s === 'Activo' ? 'success' : s === 'Invitado' ? 'primary' : 'error') as 'success' | 'primary' | 'error'
const headers: DataTableHeader<User>[] = [
  { key: 'name', title: 'Nombre', width: '30%' },
  { key: 'role', title: 'Rol', width: '11%' },
  { key: 'team', title: 'Equipo', width: '13%' },
  { key: 'status', title: 'Estado', width: '12%', sortable: false },
  { key: 'lastSeen', title: 'Última conexión', width: '15%', sortable: false, filterable: false },
  { key: 'projects', title: 'Proyectos', align: 'end', width: '10%' },
  { key: 'actions', title: '', width: '48px', sortable: false, filterable: false },
]
</script>

<template>
  <AppShell title="Usuarios">
    <div class="crud">
      <AuPageHeader title="Personas" :description="`${rows.length} miembros en el espacio de trabajo Acme.`" :breadcrumbs="[{ label: 'Ajustes', to: '/plantillas/ajustes' }, { label: 'Personas' }]">
        <template #actions>
          <AuButton icon="download" @click="toast.success('Exportación lista', 'personas.csv')">Exportar</AuButton>
          <AuButton color="primary" icon="plus" @click="openEdit(null)">Invitar persona</AuButton>
        </template>
      </AuPageHeader>

      <AuTabs v-model="tab" variant="editor" :items="[{ label: `Todos (${rows.length})`, value: 'all' }, { label: `Activos (${count('Activo')})`, value: 'Activo' }, { label: `Invitados (${count('Invitado')})`, value: 'Invitado' }, { label: `Suspendidos (${count('Suspendido')})`, value: 'Suspendido' }]" />

      <div class="crud__bar">
        <template v-if="selection.length">
          <strong>{{ selection.length }} seleccionados</strong>
          <AuMenu label="Cambiar rol" :items="(['Admin', 'Editor', 'Lector'] as const).map((r) => ({ label: r, onSelect: () => { rows.forEach((u) => selection.includes(u.id) && (u.role = r)); toast.success(`Rol cambiado a ${r}`) } }))" />
          <AuButton icon="mail" @click="toast.info('Invitaciones reenviadas')">Reenviar invitación</AuButton>
          <AuButton color="error" icon="lock" @click="bulkOpen = true">Suspender</AuButton>
          <span style="flex: 1" />
          <AuButton variant="text" @click="selection = []">Deseleccionar</AuButton>
        </template>
        <template v-else>
          <AuTextField v-model="q" icon="search" placeholder="Buscar por nombre o correo" style="width: 280px" />
          <AuSelect v-model="role" :options="[{ value: 'all', label: 'Todos los roles' }, { value: 'Admin', label: 'Admin' }, { value: 'Editor', label: 'Editor' }, { value: 'Lector', label: 'Lector' }]" style="width: 160px" />
          <AuCombobox v-model="team" multiple placeholder="Equipos" :options="teams.map((t) => ({ label: t, value: t }))" style="width: 240px" />
        </template>
      </div>
      <div v-if="activeFilters.length && !selection.length" class="crud__chips">
        <AuTag v-for="f in activeFilters" :key="f.k" removable @remove="clearFilter(f.k)">{{ f.label }}</AuTag>
        <AuButton size="sm" variant="text" @click="clearAll">Limpiar todo</AuButton>
      </div>

      <AuDataTable
        v-model="selection"
        v-model:sort-by="sortBy"
        v-model:page="page"
        :headers="headers"
        :items="filtered"
        :search="q"
        :filter-keys="['name', 'email']"
        :items-per-page="10"
        :items-per-page-options="[10, 25, 50]"
        show-select
        fixed-header
        @click:row="(_e, { item }) => openDetail(item)"
      >
        <template #item.name="{ item }">
          <span class="crud__person"><AuAvatar :name="item.name" :size="26" /><span><span>{{ item.name }}</span><small>{{ item.email }}</small></span></span>
        </template>
        <template #item.status="{ value }"><AuBadge :color="statusColor(value)">{{ value }}</AuBadge></template>
        <template #item.actions="{ item }">
          <span @click.stop>
            <AuMenu icon="more" :chevron="false" placement="bottom span-left" :items="[{ label: 'Ver detalle', icon: 'eye', onSelect: () => openDetail(item) }, { label: 'Editar', icon: 'edit', shortcut: 'E', onSelect: () => openEdit(item) }, { label: 'Copiar correo', icon: 'copy', onSelect: () => toast.info('Correo copiado') }, { type: 'separator' }, { label: 'Eliminar', icon: 'trash', danger: true, onSelect: () => askDelete(item) }]" />
          </span>
        </template>
        <template #no-data>
          <AuEmptyState compact icon="search" title="Nadie coincide con los filtros" description="Prueba con otro término o quita filtros.">
            <AuButton size="sm" @click="clearAll(); tab = 'all'">Limpiar filtros</AuButton>
          </AuEmptyState>
        </template>
      </AuDataTable>
    </div>

    <AuDrawer v-model="drawer" :title="editing ? 'Editar persona' : 'Invitar persona'" :width="440">
      <div class="crud__form">
        <AuFormField label="Nombre completo" required :error="errors.name"><AuTextField v-model="form.name" placeholder="Ana García" /></AuFormField>
        <AuFormField label="Correo electrónico" required :error="errors.email" hint="Recibirá la invitación en esta dirección."><AuTextField v-model="form.email" type="email" icon="mail" placeholder="nombre@empresa.com" /></AuFormField>
        <AuFormField label="Rol">
          <AuRadioGroup v-model="form.role" :options="[{ label: 'Admin — gestiona miembros y facturación', value: 'Admin' }, { label: 'Editor — crea y modifica proyectos', value: 'Editor' }, { label: 'Lector — solo lectura', value: 'Lector' }]" />
        </AuFormField>
        <AuFormField label="Equipo"><AuSelect v-model="form.team" :options="teams.map((t) => ({ label: t, value: t }))" /></AuFormField>
        <AuSwitch v-if="editing" v-model="form.active">Cuenta activa</AuSwitch>
        <AuTextarea v-model="form.notes" label="Notas internas" :rows="3" :maxlength="200" placeholder="Opcional" />
      </div>
      <template #footer="{ close }">
        <AuButton @click="close">Cancelar</AuButton>
        <AuButton color="primary" :icon="editing ? 'check' : 'mail'" @click="save">{{ editing ? 'Guardar cambios' : 'Enviar invitación' }}</AuButton>
      </template>
    </AuDrawer>

    <AuDialog v-model="detailOpen" :title="detail?.name ?? ''" :description="detail?.email" :width="520">
      <template v-if="detail">
        <AuTabs v-model="detailTab" variant="tool" :items="[{ label: 'Información', value: 'info' }, { label: 'Actividad', value: 'activity' }]">
          <template #info>
            <div style="padding-top: 12px">
              <AuProperties :items="[{ key: 's', label: 'Estado' }, { key: 'r', label: 'Rol', value: detail.role }, { key: 't', label: 'Equipo', value: detail.team }, { key: 'id', label: 'ID', value: `usr_${detail.id}`, mono: true }, { key: 'l', label: 'Última conexión', value: detail.lastSeen }, { key: 'p', label: 'Proyectos', value: String(detail.projects) }]">
                <template #value-s><AuBadge :color="statusColor(detail.status)">{{ detail.status }}</AuBadge></template>
              </AuProperties>
            </div>
          </template>
          <template #activity><p class="doc-muted" style="padding-top: 12px">Inició sesión desde Madrid · Chrome en Windows.</p></template>
        </AuTabs>
      </template>
      <template #footer="{ close }">
        <AuButton color="error" icon="trash" @click="close(); detail && askDelete(detail)">Eliminar</AuButton>
        <span style="flex: 1" />
        <AuButton @click="close">Cerrar</AuButton>
        <AuButton color="primary" icon="edit" @click="close(); detail && openEdit(detail)">Editar</AuButton>
      </template>
    </AuDialog>

    <AuAlertDialog v-model="deleteOpen" :title="`¿Eliminar a ${toDelete?.name}?`" description="Perderá el acceso de inmediato y sus proyectos pasarán al propietario del espacio. Esta acción no se puede deshacer." confirm-text="Eliminar" @confirm="doDelete" />
    <AuAlertDialog v-model="bulkOpen" type="warning" :title="`¿Suspender ${selection.length} cuentas?`" description="No podrán iniciar sesión hasta que las reactives." confirm-text="Suspender" @confirm="bulkSuspend" />
  </AppShell>
</template>

<style>
.crud { display: flex; flex-direction: column; gap: 12px; padding: 20px 24px 40px; max-width: 1440px; margin: 0 auto; }
.crud__bar { display: flex; align-items: center; gap: 8px; min-height: 32px; flex-wrap: wrap; }
.crud__chips { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.crud__person { display: inline-flex; align-items: center; gap: 10px; min-width: 0; }
.crud__person > span { display: flex; flex-direction: column; line-height: 1.3; min-width: 0; }
.crud__person small { color: var(--au-text-secondary); font-size: var(--au-text-xs); overflow: hidden; text-overflow: ellipsis; }
.crud__foot { display: flex; justify-content: flex-end; }
.crud__form { display: flex; flex-direction: column; gap: 16px; }
</style>
