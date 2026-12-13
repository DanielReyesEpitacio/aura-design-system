<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import AppShell from './AppShell.vue'
import {
  AuPageHeader, AuButton, AuTextField, AuSegmented, AuAvatar, AuAvatarGroup, AuMenu, AuIcon, AuDialog, AuFormField,
  AuSelect, AuTextarea, AuTag, useToast,
} from '../../../components'
import { tasks as seed, users, type Task, type TaskStatus } from '../../mock'

const toast = useToast()
const tasks = ref<Task[]>(seed.map((t) => ({ ...t })))
const columns: { id: TaskStatus; label: string; limit?: number }[] = [
  { id: 'todo', label: 'Por hacer' },
  { id: 'doing', label: 'En curso', limit: 3 },
  { id: 'review', label: 'En revisión', limit: 2 },
  { id: 'done', label: 'Hecho' },
]
const q = ref('')
const prio = ref<string[]>([])
const visible = computed(() => tasks.value.filter((t) =>
  (!q.value || t.title.toLowerCase().includes(q.value.toLowerCase())) && (!prio.value.length || prio.value.includes(t.priority))))
const byCol = (c: TaskStatus) => visible.value.filter((t) => t.status === c)
const points = (c: TaskStatus) => byCol(c).reduce((a, t) => a + t.points, 0)

/* drag & drop nativo + teclado */
const dragId = ref<number | null>(null)
const overCol = ref<TaskStatus | null>(null)
function onDragStart(e: DragEvent, t: Task) {
  dragId.value = t.id
  e.dataTransfer!.effectAllowed = 'move'
  e.dataTransfer!.setData('text/plain', String(t.id))
}
function onDrop(c: TaskStatus) {
  const t = tasks.value.find((x) => x.id === dragId.value)
  if (t && t.status !== c) move(t, c)
  dragId.value = null
  overCol.value = null
}
function move(t: Task, c: TaskStatus) {
  const from = t.status
  t.status = c
  const label = columns.find((x) => x.id === c)!.label
  toast.push({ title: `Movida a «${label}»`, description: t.title, type: 'neutral', action: { label: 'Deshacer', onClick: () => (t.status = from) } })
}
function onKey(e: KeyboardEvent, t: Task) {
  const i = columns.findIndex((c) => c.id === t.status)
  if (e.key === 'ArrowRight' && i < columns.length - 1) move(t, columns[i + 1]!.id)
  if (e.key === 'ArrowLeft' && i > 0) move(t, columns[i - 1]!.id)
}

/* alta / edición */
const dialog = ref(false)
const editing = ref<Task | null>(null)
const form = reactive({ title: '', status: 'todo' as TaskStatus, priority: 'media' as Task['priority'], assignee: users[0]!.name, tag: 'Frontend', points: 3, description: '' })
const tagColors: Record<string, string> = { Frontend: 'var(--au-chart-1)', Infra: 'var(--au-chart-2)', Backend: 'var(--au-chart-3)', Docs: 'var(--au-chart-4)', Diseño: 'var(--au-chart-5)' }
function openNew(c: TaskStatus) {
  editing.value = null
  Object.assign(form, { title: '', status: c, priority: 'media', assignee: users[0]!.name, tag: 'Frontend', points: 3, description: '' })
  dialog.value = true
}
function openEdit(t: Task) {
  editing.value = t
  Object.assign(form, { title: t.title, status: t.status, priority: t.priority, assignee: t.assignee, tag: t.tag, points: t.points, description: '' })
  dialog.value = true
}
function save() {
  if (!form.title.trim()) return
  const data = { title: form.title, status: form.status, priority: form.priority, assignee: form.assignee, tag: form.tag, tagColor: tagColors[form.tag]!, points: form.points }
  if (editing.value) Object.assign(editing.value, data)
  else tasks.value.push({ id: Date.now(), ...data })
  dialog.value = false
  toast.success(editing.value ? 'Tarea actualizada' : 'Tarea creada')
}
const prioIcon = { alta: 'arrow-up', media: 'minus', baja: 'arrow-down' } as const
</script>

<template>
  <AppShell title="Tablero">
    <div class="kb">
      <AuPageHeader title="Sprint 24" description="2 – 13 dic · Objetivo: tabla de datos v2 y alertas de latencia.">
        <template #title-extra><AuTag dot="var(--au-success)">Activo</AuTag></template>
        <template #actions>
          <AuAvatarGroup :people="users.slice(0, 6).map((u) => ({ name: u.name }))" :max="4" :size="26" />
          <AuButton icon="zap">Cerrar sprint</AuButton>
          <AuButton color="primary" icon="plus" @click="openNew('todo')">Nueva tarea</AuButton>
        </template>
      </AuPageHeader>
      <div class="kb__bar">
        <AuTextField v-model="q" icon="search" placeholder="Filtrar tareas" style="width: 240px" />
        <AuSegmented v-model="prio" multiple size="sm" label="Prioridad" :options="[{ value: 'alta', label: 'Alta', icon: 'arrow-up' }, { value: 'media', label: 'Media' }, { value: 'baja', label: 'Baja', icon: 'arrow-down' }]" />
        <span class="doc-muted">Arrastra las tarjetas, o enfócalas y usa ← →.</span>
      </div>

      <div class="kb__board">
        <section v-for="c in columns" :key="c.id" class="kb__col" :data-over="overCol === c.id || undefined"
          @dragover.prevent="overCol = c.id" @dragleave.self="overCol = null" @drop.prevent="onDrop(c.id)">
          <header class="kb__col-head">
            <strong>{{ c.label }}</strong>
            <span class="kb__count" :data-over-limit="(c.limit && byCol(c.id).length > c.limit) || undefined">{{ byCol(c.id).length }}<template v-if="c.limit"> / {{ c.limit }}</template></span>
            <span class="kb__pts">{{ points(c.id) }} pts</span>
            <AuButton size="sm" variant="text" icon-only icon="plus" :aria-label="`Añadir en ${c.label}`" @click="openNew(c.id)" />
          </header>
          <TransitionGroup tag="div" name="au-list" class="kb__cards">
            <article v-for="t in byCol(c.id)" :key="t.id" class="kb__card" tabindex="0" draggable="true" :data-dragging="dragId === t.id || undefined"
              @dragstart="onDragStart($event, t)" @dragend="dragId = null; overCol = null" @keydown="onKey($event, t)" @dblclick="openEdit(t)" @keydown.enter="openEdit(t)">
              <div class="kb__card-top">
                <AuTag :dot="t.tagColor">{{ t.tag }}</AuTag>
                <span style="flex: 1" />
                <AuMenu icon="more" :chevron="false" placement="bottom span-left" :items="[{ label: 'Editar', icon: 'edit', onSelect: () => openEdit(t) }, { label: 'Mover a…', icon: 'arrow-right', children: columns.filter((x) => x.id !== t.status).map((x) => ({ label: x.label, onSelect: () => move(t, x.id) })) }, { type: 'separator' }, { label: 'Eliminar', icon: 'trash', danger: true, onSelect: () => { tasks = tasks.filter((x) => x.id !== t.id); toast.info('Tarea eliminada') } }]" />
              </div>
              <p class="kb__title" :data-done="t.status === 'done' || undefined">{{ t.title }}</p>
              <footer class="kb__meta">
                <span class="kb__prio" :data-p="t.priority" :title="`Prioridad ${t.priority}`"><AuIcon :name="prioIcon[t.priority]" :size="12" /></span>
                <span class="kb__id">AU-{{ 100 + t.id }}</span>
                <span v-if="t.due" class="kb__due" :data-today="t.due === 'Hoy' || undefined"><AuIcon name="calendar" :size="12" />{{ t.due }}</span>
                <span style="flex: 1" />
                <span class="kb__pts-chip">{{ t.points }}</span>
                <AuAvatar :name="t.assignee" :size="20" />
              </footer>
            </article>
            <button v-if="!byCol(c.id).length" key="empty" type="button" class="kb__empty" @click="openNew(c.id)"><AuIcon name="plus" /> Añadir tarea</button>
          </TransitionGroup>
        </section>
      </div>
    </div>

    <AuDialog v-model="dialog" :title="editing ? `Editar AU-${100 + editing.id}` : 'Nueva tarea'" :width="520">
      <div class="kb__form">
        <AuFormField label="Título" required><AuTextField v-model="form.title" placeholder="¿Qué hay que hacer?" /></AuFormField>
        <AuTextarea v-model="form.description" label="Descripción" :rows="3" placeholder="Contexto, criterios de aceptación…" />
        <div class="doc-grid-2">
          <AuFormField label="Estado"><AuSelect v-model="form.status" :options="columns.map((c) => ({ value: c.id, label: c.label }))" /></AuFormField>
          <AuFormField label="Prioridad"><AuSelect v-model="form.priority" :options="[{ value: 'alta', label: 'Alta', icon: 'arrow-up' }, { value: 'media', label: 'Media', icon: 'minus' }, { value: 'baja', label: 'Baja', icon: 'arrow-down' }]" /></AuFormField>
          <AuFormField label="Responsable"><AuSelect v-model="form.assignee" :options="users.slice(0, 10).map((u) => ({ value: u.name, label: u.name, icon: 'user' as const }))" /></AuFormField>
          <AuFormField label="Etiqueta"><AuSelect v-model="form.tag" :options="Object.keys(tagColors).map((t) => ({ value: t, label: t }))" /></AuFormField>
        </div>
        <AuFormField label="Estimación"><AuSegmented v-model="form.points" :options="[1, 2, 3, 5, 8, 13].map((p) => ({ value: p, label: String(p) }))" /></AuFormField>
      </div>
      <template #footer="{ close }">
        <AuButton @click="close">Cancelar</AuButton>
        <AuButton color="primary" :disabled="!form.title.trim()" @click="save">{{ editing ? 'Guardar' : 'Crear tarea' }}</AuButton>
      </template>
    </AuDialog>
  </AppShell>
</template>

<style>
.kb { display: flex; flex-direction: column; gap: 12px; padding: 20px 24px; height: 100%; box-sizing: border-box; }
.kb__bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.kb__board { flex: 1; display: grid; grid-template-columns: repeat(4, minmax(240px, 1fr)); gap: 12px; min-height: 0; overflow-x: auto; }
.kb__col { display: flex; flex-direction: column; min-height: 0; border-radius: var(--au-radius-lg); background: var(--au-bg-sunken); border: 1px dashed transparent; transition: border-color var(--au-duration) var(--au-ease); }
.kb__col[data-over] { border-color: var(--au-accent); background: var(--au-accent-subtle); }
.kb__col-head { display: flex; align-items: center; gap: 8px; padding: 8px 8px 8px 12px; }
.kb__count { padding: 0 6px; border-radius: var(--au-radius-full); background: var(--au-bg-hover); font-size: var(--au-text-xs); color: var(--au-text-secondary); font-variant-numeric: tabular-nums; }
.kb__count[data-over-limit] { background: var(--au-error-bg); color: var(--au-error); }
.kb__pts { margin-left: auto; font-size: var(--au-text-xs); color: var(--au-text-secondary); }
.kb__cards > .au-list-leave-active { width: calc(100% - 16px); }
.kb__cards { position: relative; display: flex; flex-direction: column; gap: 8px; padding: 0 8px 8px; overflow-y: auto; }
.kb__card { padding: 10px; border: 1px solid var(--au-border); border-radius: var(--au-radius-md); background: var(--au-bg-panel); cursor: grab; transition: box-shadow var(--au-duration) var(--au-ease), opacity var(--au-duration); }
.kb__card:hover { border-color: var(--au-border-strong); }
.kb__card:focus-visible { outline: 2px solid var(--au-focus); outline-offset: 1px; }
.kb__card[data-dragging] { opacity: 0.4; }
.kb__card:active { cursor: grabbing; }
.kb__card-top { display: flex; align-items: center; gap: 6px; margin: -2px -4px 0 0; }
.kb__title { margin: 8px 0 10px; line-height: 1.4; }
.kb__title[data-done] { color: var(--au-text-secondary); text-decoration: line-through; }
.kb__meta { display: flex; align-items: center; gap: 8px; font-size: var(--au-text-xs); color: var(--au-text-secondary); }
.kb__prio { display: inline-grid; place-items: center; width: 16px; height: 16px; border-radius: 3px; }
.kb__prio[data-p='alta'] { color: var(--au-error); background: var(--au-error-bg); }
.kb__prio[data-p='media'] { color: var(--au-warning); background: var(--au-warning-bg); }
.kb__prio[data-p='baja'] { color: var(--au-info); background: var(--au-info-bg); }
.kb__id { font-family: var(--au-font-mono); }
.kb__due { display: inline-flex; align-items: center; gap: 3px; }
.kb__due[data-today] { color: var(--au-error); font-weight: var(--au-weight-semibold); }
.kb__pts-chip { min-width: 18px; padding: 0 4px; border-radius: var(--au-radius-full); background: var(--au-bg-hover); text-align: center; }
.kb__empty { display: flex; align-items: center; justify-content: center; gap: 6px; height: 64px; border: 1px dashed var(--au-border-strong); border-radius: var(--au-radius-md); background: none; color: var(--au-text-secondary); font: inherit; cursor: pointer; }
.kb__empty:hover { color: var(--au-text); background: var(--au-bg-hover); }
.kb__form { display: flex; flex-direction: column; gap: 14px; }
</style>
