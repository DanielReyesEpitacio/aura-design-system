<script setup lang="ts">
import { ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import {
  AuTable, AuDataTable, AuDataTableServer, AuDataTableVirtual, AuBadge, AuAvatar, AuButton, AuMenu, AuSegmented, AuTextField,
  AuSparkline, AuEmptyState, AuSwitch, AuProperties, AuCheckbox, AuIcon,
  type DataTableHeader, type DataTableOptions, type SortItem,
} from '../../../components'
import { users, orders, services, eur, type User } from '../../mock'

const levels = ['info', 'warn', 'error', 'debug'] as const
const services10k = ['api', 'web', 'worker', 'auth', 'billing']
const bigLogs = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  ts: new Date(Date.UTC(2026, 11, 15, 8, 0, 0) + i * 7000).toISOString().slice(11, 19),
  service: services10k[(i * 7) % services10k.length]!,
  level: levels[(i * 13) % 17 === 0 ? 2 : (i * 5) % 9 === 0 ? 1 : i % 4 === 3 ? 3 : 0],
  message: `Petición ${(i * 2654435761) % 100000} procesada en ${(i * 37) % 900 + 12} ms`,
}))
const bigHeaders = [
  { key: 'id', title: '#', width: 70, mono: true },
  { key: 'ts', title: 'Hora', width: 90, mono: true },
  { key: 'service', title: 'Servicio', width: 100 },
  { key: 'level', title: 'Nivel', width: 80 },
  { key: 'message', title: 'Mensaje' },
]
const bigSelected = ref<number[]>([])
const bigSearch = ref('')
const codeVirtual = `<AuDataTableVirtual :headers="headers" :items="logs" height="360"
  show-select v-model="selected" :search="search" />`

const statusColor = (s: string) => (s === 'Activo' ? 'success' : s === 'Invitado' ? 'primary' : 'error') as 'success' | 'primary' | 'error'
const orderColor = (s: string) => ({ Pagado: 'success', Pendiente: 'warning', Reembolsado: 'neutral', Fallido: 'error' } as const)[s as 'Pagado']

/* ---------- AuDataTable completa ---------- */
const sel = ref<unknown[]>([1002])
const q = ref('')
const density = ref<'compact' | 'default' | 'comfortable'>('default')
const loading = ref(false)
function reload() { loading.value = true; setTimeout(() => (loading.value = false), 1200) }
const userHeaders: DataTableHeader<User>[] = [
  { key: 'name', title: 'Nombre', width: '30%' },
  { key: 'role', title: 'Rol', width: '12%' },
  { key: 'team', title: 'Equipo' },
  { key: 'status', title: 'Estado', width: '14%' },
  { key: 'projects', title: 'Proyectos', align: 'end', width: '12%' },
  { key: 'actions', title: '', width: '48px', sortable: false, filterable: false },
]

/* ---------- Expandir, agrupar, multiorden ---------- */
const groupOn = ref(true)
const expanded = ref<unknown[]>([])
const sortBy = ref<SortItem[]>([{ key: 'projects', order: 'desc' }])
const teamHeaders: DataTableHeader<User>[] = [
  { key: 'name', title: 'Nombre' },
  { key: 'team', title: 'Equipo' },
  { key: 'role', title: 'Rol' },
  { key: 'projects', title: 'Proyectos', align: 'end' },
]

/* ---------- AuDataTableServer con un backend simulado ---------- */
const db: User[] = Array.from({ length: 1240 }, (_, i) => {
  const u = users[i % users.length]!
  return { ...u, id: 50000 + i, name: i < users.length ? u.name : `${u.name.split(' ')[0]} ${u.name.split(' ')[1]} ${i}`, projects: (i * 37) % 41 }
})
const serverItems = ref<User[]>([])
const serverTotal = ref(0)
const serverLoading = ref(false)
const serverSearch = ref('')
const lastRequest = ref('')
let req = 0
/** Simula `GET /api/users?page=…&limit=…&sort=…&q=…` con 500 ms de latencia. */
function fakeApi({ page, itemsPerPage, sortBy, search }: DataTableOptions): Promise<{ items: User[]; total: number }> {
  return new Promise((resolve) => setTimeout(() => {
    let rows = db
    if (search) rows = rows.filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase()))
    for (const s of [...sortBy].reverse()) {
      rows = [...rows].sort((a, b) => {
        const x = a[s.key as keyof User], y = b[s.key as keyof User]
        const r = typeof x === 'number' ? (x as number) - (y as number) : String(x).localeCompare(String(y), 'es')
        return s.order === 'desc' ? -r : r
      })
    }
    const from = itemsPerPage === -1 ? 0 : (page - 1) * itemsPerPage
    resolve({ items: itemsPerPage === -1 ? rows : rows.slice(from, from + itemsPerPage), total: rows.length })
  }, 500))
}
async function load(options: DataTableOptions) {
  const id = ++req
  const sort = options.sortBy.map((s) => `${s.key}:${s.order}`).join(',')
  lastRequest.value = `GET /api/users?page=${options.page}&limit=${options.itemsPerPage}${sort ? `&sort=${sort}` : ''}${options.search ? `&q=${encodeURIComponent(options.search)}` : ''}`
  serverLoading.value = true
  const res = await fakeApi(options)
  if (id !== req) return // llegó tarde: ya se pidió otra cosa
  serverItems.value = res.items
  serverTotal.value = res.total
  serverLoading.value = false
}

/* ---------- Código de ejemplo ---------- */
const codeSimple = `<AuTable density="compact" hover>
  <thead><tr><th>Plan</th><th class="num">Usuarios</th><th class="num">Precio</th></tr></thead>
  <tbody>
    <tr v-for="p in plans" :key="p.name">…</tr>
  </tbody>
  <tfoot><tr><td>Total</td>…</tr></tfoot>
</AuTable>`
const codeData = `<AuDataTable
  v-model="selected"
  :headers="[
    { key: 'name', title: 'Nombre' },
    { key: 'status', title: 'Estado' },
    { key: 'projects', title: 'Proyectos', align: 'end' },
  ]"
  :items="users"
  :search="q"
  show-select
>
  <!-- Una celda: item.<key> -->
  <template #item.status="{ value }"><AuBadge :color="statusColor(value)">{{ value }}</AuBadge></template>
  <!-- Una cabecera: header.<key> -->
  <template #header.projects="{ column }">{{ column.title }} <AuIcon name="info" /></template>
  <!-- Sin resultados -->
  <template #no-data><AuEmptyState title="Sin resultados" /></template>
</AuDataTable>`
const codeExpand = `<AuDataTable
  v-model:expanded="expanded"
  v-model:sort-by="sortBy"
  :group-by="[{ key: 'team', order: 'asc' }]"
  :headers :items="users"
  show-expand multi-sort
>
  <template #expanded-row="{ columns, item }">
    <td :colspan="columns.length">…detalle de {{ item.name }}…</td>
  </template>
</AuDataTable>`
const codeServer = `<AuDataTableServer
  :headers
  :items="page.items"
  :items-length="page.total"
  :loading
  :search="q"
  @update:options="load"
/>

<script setup>
async function load({ page, itemsPerPage, sortBy, search }) {
  loading.value = true
  const res = await api.get('/users', { params: { page, limit: itemsPerPage, sort: sortBy, q: search } })
  page.value = res.data           // { items, total }
  loading.value = false
}
<\/script>`
const codeRow = `<AuDataTable :headers :items>
  <!-- La fila entera: tú pones el <tr> -->
  <template #item="{ item, props, isSelected, toggleSelect }">
    <tr v-bind="props" :class="{ 'is-on': isSelected }">…</tr>
  </template>
  <!-- Encima y debajo de la tabla -->
  <template #top>…barra de búsqueda…</template>
  <template #bottom="{ page, pageCount, setPage }">…paginación propia…</template>
</AuDataTable>`

const plans = [
  { name: 'Gratis', users: 1240, price: 0 },
  { name: 'Equipo', users: 958, price: 12 },
  { name: 'Pro', users: 1530, price: 29 },
  { name: 'Empresa', users: 412, price: 79 },
]

const slotsRef = [
  ['top / bottom', 'Encima y debajo de la tabla. `bottom` sustituye a la paginación', 'page, itemsPerPage, pageCount, itemsLength, setPage, setItemsPerPage'],
  ['headers', 'La fila de cabecera entera', 'columns, sortBy, toggleSort, selectAll, allSelected, someSelected'],
  ['header.<key>', 'El contenido de una cabecera', 'column, isSorted, sortOrder, toggleSort'],
  ['item', 'La fila entera (pones tú el <tr>)', 'item, index, props, isSelected, toggleSelect, isExpanded, toggleExpand'],
  ['item.<key>', 'Una celda', 'item, value, column, index, isSelected, toggleSelect, …'],
  ['item.data-table-select / -expand', 'La casilla de selección o el botón de expandir', 'igual que item.<key>'],
  ['expanded-row', 'Fila de detalle bajo una fila expandida', 'item, columns'],
  ['group-header', 'Cabecera de un grupo', 'item (key, value, items), isGroupOpen, toggleGroup, columns'],
  ['body.prepend / body.append', 'Filas extra al principio o al final', 'columns'],
  ['no-data / loading', 'Sin datos / cargando sin datos', '—'],
  ['footer.prepend / tfoot', 'Al inicio del pie / un <tfoot> propio', 'columns'],
]
</script>

<template>
  <DocPage
    category="Componentes"
    title="Tablas"
    description="Tres componentes: AuTable para una tabla HTML con estilo; AuDataTable cuando tienes los datos en el navegador (ordena, busca, selecciona, expande, agrupa y pagina); AuDataTableServer cuando la paginación, el orden y la búsqueda los hace el backend."
    :components="['AuTable', 'AuDataTable', 'AuDataTableServer']"
    :primitives="['Checkbox']"
    :dos="['AuTable para tablas pequeñas y estáticas que maquetas tú.', 'AuDataTable hasta unos pocos miles de filas ya cargadas.', 'AuDataTableServer cuando los datos viven en el backend o son muchos.', 'Alinea a la derecha números y fechas (align: \'end\').']"
    :donts="['No pagines en cliente lo que el backend ya pagina: usa AuDataTableServer.', 'No pongas más de 7–8 columnas visibles.', 'No uses tablas para maquetar contenido que no es tabular.']"
  >
    <Example title="AuTable: tabla simple" description="Solo estilo (densidad, hover, rayado, cabecera fija). Tú escribes thead, tbody y tfoot." :code="codeSimple" column>
      <AuTable density="compact" hover style="width: 100%">
        <thead><tr><th>Plan</th><th class="dt-num">Usuarios</th><th class="dt-num">Precio/mes</th><th class="dt-num">Ingresos</th></tr></thead>
        <tbody>
          <tr v-for="p in plans" :key="p.name">
            <td>{{ p.name }}</td>
            <td class="dt-num">{{ p.users.toLocaleString('es') }}</td>
            <td class="dt-num">{{ eur(p.price) }}</td>
            <td class="dt-num">{{ eur(p.price * p.users) }}</td>
          </tr>
        </tbody>
        <tfoot>
          <tr><td>Total</td><td class="dt-num">{{ plans.reduce((a, p) => a + p.users, 0).toLocaleString('es') }}</td><td /><td class="dt-num">{{ eur(plans.reduce((a, p) => a + p.price * p.users, 0)) }}</td></tr>
        </tfoot>
      </AuTable>
    </Example>

    <Example title="AuDataTable: en el navegador" description="Búsqueda, densidad, orden (clic en la cabecera), selección con acciones masivas, celdas por slot y paginación incluida." :code="codeData" column>
      <div class="dt-toolbar">
        <template v-if="sel.length">
          <strong>{{ sel.length }} seleccionados</strong>
          <AuButton size="sm" icon="mail">Reenviar invitación</AuButton>
          <AuButton size="sm" color="error" variant="tonal" icon="trash">Suspender</AuButton>
          <AuButton size="sm" variant="text" @click="sel = []">Deseleccionar</AuButton>
        </template>
        <template v-else>
          <AuTextField v-model="q" icon="search" placeholder="Buscar personas…" style="width: 240px" />
          <span style="flex: 1" />
          <AuSegmented v-model="density" size="sm" :options="[{ value: 'compact', icon: 'menu' }, { value: 'default', icon: 'grid' }, { value: 'comfortable', icon: 'layers' }]" />
          <AuButton size="sm" variant="text" icon="refresh" @click="reload">Recargar</AuButton>
        </template>
      </div>
      <AuDataTable v-model="sel" :headers="userHeaders" :items="users" :search="q" :items-per-page="8" :items-per-page-options="[8, 16, -1]" show-select :density="density" :loading="loading" style="width: 100%">
        <template #item.name="{ item }">
          <span class="dt-person"><AuAvatar :name="item.name" :size="22" /><span><span class="dt-name">{{ item.name }}</span><span class="dt-mail">{{ item.email }}</span></span></span>
        </template>
        <template #header.projects="{ column }">
          <span class="dt-hint">{{ column.title }} <AuIcon name="info" :size="12" title="Proyectos activos en los últimos 30 días" /></span>
        </template>
        <template #item.status="{ value }"><AuBadge :color="statusColor(String(value))">{{ value }}</AuBadge></template>
        <template #item.actions><AuMenu icon="more" placement="bottom span-left" :items="[{ label: 'Ver perfil', icon: 'user' }, { label: 'Cambiar rol', icon: 'edit' }, { type: 'separator' }, { label: 'Suspender', icon: 'lock', danger: true }]" /></template>
        <template #no-data><AuEmptyState compact icon="search" title="Sin resultados" :description="`Nadie coincide con «${q}».`" /></template>
      </AuDataTable>
    </Example>

    <Example title="Expandir, agrupar y ordenar por varias columnas" description="show-expand + slot expanded-row; group-by por equipo; multi-sort (el número indica la prioridad)." :code="codeExpand" column>
      <div class="dt-toolbar"><AuSwitch v-model="groupOn" label="Agrupar por equipo" /></div>
      <AuDataTable
        v-model:expanded="expanded"
        v-model:sort-by="sortBy"
        :group-by="groupOn ? [{ key: 'team', order: 'asc' }] : []"
        :headers="teamHeaders"
        :items="users"
        :items-per-page="-1"
        show-expand
        multi-sort
        hide-default-footer
        density="compact"
        style="width: 100%"
      >
        <template #expanded-row="{ columns, item }">
          <td :colspan="columns.length">
            <AuProperties :items="[{ key: 'mail', label: 'Correo', value: item.email }, { key: 'status', label: 'Estado' }, { key: 'last', label: 'Última conexión', value: item.lastSeen }]">
              <template #value-status><AuBadge :color="statusColor(item.status)">{{ item.status }}</AuBadge></template>
            </AuProperties>
          </td>
        </template>
      </AuDataTable>
    </Example>

    <Example title="AuDataTableServer: paginación en el backend" description="1.240 registros en un backend simulado (500 ms). La tabla no ordena ni pagina: emite update:options y tú pides la página." :code="codeServer" column>
      <div class="dt-toolbar">
        <AuTextField v-model="serverSearch" icon="search" placeholder="Buscar en el servidor…" style="width: 240px" />
        <span style="flex: 1" />
        <code class="dt-req">{{ lastRequest }}</code>
      </div>
      <AuDataTableServer
        :headers="[{ key: 'id', title: 'ID', mono: true, width: '90px' }, { key: 'name', title: 'Nombre' }, { key: 'team', title: 'Equipo' }, { key: 'status', title: 'Estado', sortable: false }, { key: 'projects', title: 'Proyectos', align: 'end' }]"
        :items="serverItems"
        :items-length="serverTotal"
        :loading="serverLoading"
        :search="serverSearch"
        density="compact"
        style="width: 100%"
        @update:options="load"
      >
        <template #item.status="{ value }"><AuBadge :color="statusColor(String(value))">{{ value }}</AuBadge></template>
      </AuDataTableServer>
    </Example>

    <Example title="Filas, cabecera y pie a medida" description="Con el slot item pones tú el <tr> completo; top y bottom rodean la tabla." :code="codeRow" column>
      <AuDataTable :headers="[{ key: 'id', title: 'Pedido' }, { key: 'customer', title: 'Cliente' }, { key: 'total', title: 'Total', align: 'end' }]" :items="orders" :items-per-page="4" style="width: 100%">
        <template #top="{ itemsLength }"><div class="dt-top"><strong>Pedidos</strong><span class="doc-muted">{{ itemsLength }} en total</span></div></template>
        <template #item="{ item, props, isSelected, toggleSelect }">
          <tr v-bind="props" class="dt-row" :data-selected="isSelected || undefined">
            <td><span class="dt-person"><AuCheckbox :model-value="isSelected" aria-label="Marcar" @update:model-value="toggleSelect" @click.stop /><code>{{ item.id }}</code></span></td>
            <td><span class="dt-person"><AuAvatar :name="item.customer" :size="20" />{{ item.customer }} <AuBadge :color="orderColor(item.status)" variant="outlined">{{ item.status }}</AuBadge></span></td>
            <td class="dt-num"><strong>{{ eur(item.total) }}</strong></td>
          </tr>
        </template>
        <template #bottom="{ page, pageCount, setPage }">
          <div class="dt-bottom">
            <AuButton size="sm" variant="text" icon="chevron-left" :disabled="page <= 1" @click="setPage(page - 1)">Anterior</AuButton>
            <span class="doc-muted">Página {{ page }} de {{ pageCount }}</span>
            <AuButton size="sm" variant="text" :disabled="page >= pageCount" @click="setPage(page + 1)">Siguiente</AuButton>
          </div>
        </template>
      </AuDataTable>
    </Example>

    <Example title="Más ejemplos" description="Compacta y rayada con moneda; estado de servicios con minigráficos; cargando y vacía." column>
      <AuDataTable :headers="[{ key: 'id', title: 'Pedido', mono: true, width: '18%' }, { key: 'customer', title: 'Cliente' }, { key: 'date', title: 'Fecha', width: '16%' }, { key: 'status', title: 'Estado', width: '16%' }, { key: 'total', title: 'Total', align: 'end', format: eur, width: '16%' }]" :items="orders" density="compact" striped hide-default-footer style="width: 100%">
        <template #item.status="{ value }"><AuBadge :color="orderColor(String(value))">{{ value }}</AuBadge></template>
      </AuDataTable>
      <AuDataTable :headers="[{ key: 'name', title: 'Servicio' }, { key: 'region', title: 'Región', mono: true, width: '14%' }, { key: 'trend', title: 'Latencia (7 d)', width: '22%', sortable: false }, { key: 'latency', title: 'p95', align: 'end', width: '12%' }, { key: 'uptime', title: 'Disponib.', align: 'end', width: '12%' }]" :items="services" item-value="name" hide-default-footer style="width: 100%">
        <template #item.name="{ item }"><span class="dt-svc"><span class="dt-dot" :data-s="item.status" />{{ item.name }}</span></template>
        <template #item.trend="{ item }"><AuSparkline :data="item.trend" :color="item.status === 'ok' ? 'var(--au-chart-1)' : 'var(--au-error)'" :width="110" :height="22" /></template>
        <template #item.latency="{ value }">{{ value ? `${value} ms` : '—' }}</template>
        <template #item.uptime="{ value }">{{ Number(value).toLocaleString('es') }} %</template>
      </AuDataTable>
      <div class="doc-grid-2" style="width: 100%">
        <AuDataTable :headers="[{ key: 'a', title: 'Nombre' }, { key: 'b', title: 'Total', align: 'end' }]" :items="[]" loading hide-default-footer />
        <AuDataTable :headers="[{ key: 'a', title: 'Nombre' }, { key: 'b', title: 'Total', align: 'end' }]" :items="[]" hide-default-footer>
          <template #no-data><AuEmptyState compact title="Aún no hay facturas" icon="file-text" /></template>
        </AuDataTable>
      </div>
    </Example>

    <Example title="Slots de AuDataTable y AuDataTableServer" description="Los mismos nombres en ambos componentes." column>
      <AuTable density="compact" style="width: 100%">
        <thead><tr><th style="width: 26%">Slot</th><th>Para qué</th><th style="width: 38%">Props</th></tr></thead>
        <tbody>
          <tr v-for="[name, what, p] in slotsRef" :key="name"><td><code>{{ name }}</code></td><td>{{ what }}</td><td class="dt-props">{{ p }}</td></tr>
        </tbody>
      </AuTable>
    </Example>
    <Example title="Tabla virtual" :description="`10.000 filas: solo se dibujan las visibles. Ordena, busca y selecciona igual que AuDataTable, sin paginación. ${bigSelected.length} seleccionadas.`" :code="codeVirtual" column>
      <AuTextField v-model="bigSearch" placeholder="Buscar en 10.000 filas…" style="max-width: 280px" />
      <AuDataTableVirtual v-model="bigSelected" :headers="bigHeaders" :items="bigLogs" :search="bigSearch" height="360" density="compact" show-select>
        <template #item.level="{ value }"><AuBadge :type="value === 'error' ? 'error' : value === 'warn' ? 'warning' : value === 'debug' ? 'neutral' : 'info'">{{ value }}</AuBadge></template>
      </AuDataTableVirtual>
    </Example>
  </DocPage>
</template>

<style>
.dt-num { text-align: right !important; }
.dt-toolbar { display: flex; align-items: center; gap: 8px; min-height: 32px; width: 100%; }
.dt-person { display: inline-flex; align-items: center; gap: 8px; min-width: 0; }
.dt-person > span { display: flex; flex-direction: column; min-width: 0; line-height: 1.25; }
.dt-name { overflow: hidden; text-overflow: ellipsis; }
.dt-mail { font-size: var(--au-text-xs); color: var(--au-text-secondary); overflow: hidden; text-overflow: ellipsis; }
.au-table--compact .dt-mail { display: none; }
.dt-hint { display: inline-flex; align-items: center; gap: 4px; }
.dt-svc { display: inline-flex; align-items: center; gap: 8px; }
.dt-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--au-success); }
.dt-dot[data-s='warning'] { background: var(--au-warning); }
.dt-dot[data-s='down'] { background: var(--au-error); }
.dt-req { padding: 2px 6px; border-radius: var(--au-radius-sm); background: var(--au-bg-sunken); font-size: var(--au-text-xs); color: var(--au-text-secondary); }
.dt-top { display: flex; align-items: baseline; gap: 8px; padding: 10px 12px; border-bottom: 1px solid var(--au-border-strong); }
.dt-bottom { display: flex; align-items: center; justify-content: space-between; padding: 6px 8px; border-top: 1px solid var(--au-border-strong); background: var(--au-bg-panel); }
.dt-row { cursor: pointer; }
.dt-props { color: var(--au-text-secondary); font-size: var(--au-text-sm); }
</style>
