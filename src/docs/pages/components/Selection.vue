<script setup lang="ts">
import { ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import { AuSelect, AuCombobox, AuSegmented, AuAvatar, AuBadge, AuButton } from '../../../components'
import { users } from '../../mock'

const region = ref('eu-west')
const env = ref<string>()
const owner = ref<number>()
const labels = ref<string[]>(['bug', 'frontend'])
const period = ref('30d')
const density = ref('default')

const regions = [
  { label: 'Europa (Irlanda)', value: 'eu-west', icon: 'globe' as const, hint: 'eu-west-1' },
  { label: 'Europa (Fráncfort)', value: 'eu-central', icon: 'globe' as const, hint: 'eu-central-1' },
  { label: 'EE. UU. (Virginia)', value: 'us-east', icon: 'globe' as const, hint: 'us-east-1' },
  { label: 'Asia (Tokio)', value: 'ap-ne', icon: 'globe' as const, hint: 'sin capacidad', disabled: true },
]
const people = users.map((u) => ({ label: u.name, value: u.id, hint: u.team }))
const tagOptions = ['bug', 'frontend', 'backend', 'diseño', 'documentación', 'rendimiento', 'seguridad', 'accesibilidad'].map((t) => ({ label: t, value: t }))

const codeSelect = `<AuSelect v-model="region" label="Región" :options="[
  { label: 'Europa (Irlanda)', value: 'eu-west', icon: 'globe', hint: 'eu-west-1' },
  { label: 'Asia (Tokio)', value: 'ap-ne', disabled: true },
]" />`
const assignee = ref<number>(1003)
const reviewers = ref<number[]>([1001, 1004])
const statusColor = (s: string) => (s === 'Activo' ? 'success' : s === 'Invitado' ? 'primary' : 'error') as 'success' | 'primary' | 'error'
const userById = (id: unknown) => users.find((u) => u.id === id)
const codeSlots = `<AuSelect v-model="assignee" :options="people">
  <!-- Cada opción -->
  <template #item="{ item, isSelected }">
    <AuAvatar :name="item.label" /> {{ item.label }} <AuBadge>{{ item.hint }}</AuBadge>
  </template>
  <!-- Lo que se ve seleccionado -->
  <template #selection="{ item }"><AuAvatar :name="item.label" /> {{ item.label }}</template>
  <!-- Fijo al final de la lista -->
  <template #append-item><AuButton variant="text" icon="plus">Invitar persona…</AuButton></template>
</AuSelect>

<AuCombobox v-model="reviewers" multiple :options="people">
  <template #chip="{ item, remove }"><AuAvatar :name="item.label" /> … <button @click="remove">×</button></template>
  <template #no-data="{ query }">Nadie se llama «{{ query }}»</template>
</AuCombobox>`
const codeCombo = `<AuCombobox v-model="labels" multiple label="Etiquetas" :options="tags" />`
</script>

<template>
  <DocPage
    category="Componentes"
    title="Select y combobox"
    description="Elegir entre opciones conocidas. Select para listas cortas (≤ 10); combobox cuando hace falta buscar o elegir varias; segmentado cuando hay 2–4 opciones y todas caben a la vista."
    :components="['AuSelect', 'AuCombobox', 'AuSegmented']"
    :primitives="['SelectRoot', 'SelectItem', 'ComboboxRoot', 'ComboboxControl', 'ToggleGroup']"
    :dos="['Ordena las opciones por frecuencia o alfabéticamente.', 'Usa hint para el dato que ayuda a decidir (versión, ID, equipo).', 'Muestra opciones deshabilitadas con el motivo en el hint.']"
    :donts="['No uses select para 2 opciones: usa segmentado o radio.', 'No escondas en un select decisiones que cambian la pantalla entera.', 'No uses combobox múltiple para más de ~10 selecciones.']"
  >
    <Example title="Select" description="Con iconos, texto secundario y opción deshabilitada. Teclado: flechas, Enter, Esc, búsqueda por letra." :code="codeSelect">
      <div class="doc-grid-2">
        <AuSelect v-model="region" label="Región" :options="regions" />
        <AuSelect v-model="env" label="Entorno" placeholder="Elige un entorno" :options="[{ label: 'Desarrollo', value: 'dev' }, { label: 'Staging', value: 'stg' }, { label: 'Producción', value: 'prod' }]" />
      </div>
    </Example>

    <Example title="Combobox con búsqueda" description="Para listas largas: escribe para filtrar. Muestra un mensaje si no hay resultados.">
      <div class="doc-grid-2">
        <AuCombobox v-model="owner" label="Responsable" placeholder="Buscar persona…" icon="user" :options="people" />
      </div>
    </Example>

    <Example title="Selección múltiple" description="Las selecciones aparecen como chips que se pueden quitar." :code="codeCombo">
      <div class="doc-grid-2">
        <AuCombobox v-model="labels" multiple label="Etiquetas" :options="tagOptions" />
      </div>
      <span class="doc-muted">Seleccionadas: {{ labels.join(', ') || '—' }}</span>
    </Example>

    <Example title="Personalizar con slots" description="item, selection, chip, prepend-item / append-item, no-data, prepend-inner / append-inner y label, como en Vuetify." :code="codeSlots">
      <div class="doc-grid-2" style="width: 100%">
        <AuSelect v-model="assignee" label="Responsable" :options="people">
          <template #item="{ item }">
            <span class="sel-person"><AuAvatar :name="item.label" :size="20" /><span class="sel-person__name">{{ item.label }}</span><AuBadge :color="statusColor(userById(item.value)?.status ?? '')">{{ userById(item.value)?.status }}</AuBadge></span>
          </template>
          <template #selection="{ item }"><span class="sel-person"><AuAvatar :name="item.label" :size="18" />{{ item.label }}</span></template>
          <template #append-item><div class="sel-foot"><AuButton size="sm" variant="text" icon="plus">Invitar persona…</AuButton></div></template>
        </AuSelect>
        <AuCombobox v-model="reviewers" multiple label="Revisores" :options="people">
          <template #chip="{ item, remove }">
            <span class="sel-chip"><AuAvatar :name="item?.label ?? ''" :size="16" />{{ item?.label.split(' ')[0] }}<button type="button" aria-label="Quitar" @pointerdown.prevent @click.stop="remove">×</button></span>
          </template>
          <template #item="{ item, isSelected }">
            <span class="sel-person"><AuAvatar :name="item.label" :size="20" /><span class="sel-person__name">{{ item.label }}</span><span v-if="isSelected" class="doc-muted">✓</span></span>
          </template>
          <template #no-data="{ query }">Nadie se llama «{{ query }}». <a href="#" @click.prevent>Invitar</a></template>
        </AuCombobox>
      </div>
    </Example>

    <Example title="Select en barra de herramientas" description="Variante flat: sin borde, se integra en cabeceras y barras." panel>
      <AuSelect v-model="region" flat :options="regions" />
      <AuSelect v-model="period" flat :options="[{ label: 'Últimas 24 h', value: '24h', icon: 'clock' }, { label: 'Últimos 7 días', value: '7d', icon: 'calendar' }, { label: 'Últimos 30 días', value: '30d', icon: 'calendar' }]" />
    </Example>

    <Example title="Segmentado" description="2–4 opciones visibles a la vez. Cambia de inmediato, sin botón de aplicar.">
      <AuSegmented v-model="period" :options="[{ label: '24 h', value: '24h' }, { label: '7 días', value: '7d' }, { label: '30 días', value: '30d' }, { label: '12 meses', value: '12m' }]" />
      <AuSegmented v-model="density" size="sm" :options="[{ label: 'Compacta', value: 'compact' }, { label: 'Normal', value: 'default' }, { label: 'Amplia', value: 'comfortable' }]" />
    </Example>
  </DocPage>
</template>

<style>
.sel-person { display: inline-flex; align-items: center; gap: 8px; min-width: 0; flex: 1; }
.sel-person__name { flex: 1; overflow: hidden; text-overflow: ellipsis; }
.sel-foot { padding: 4px; border-top: 1px solid var(--au-border); }
.sel-chip { display: inline-flex; align-items: center; gap: 4px; height: 20px; padding: 0 4px 0 2px; border-radius: var(--au-radius-full); background: var(--au-bg-hover); font-size: var(--au-text-sm); }
.sel-chip button { border: 0; background: none; color: var(--au-icon); cursor: pointer; padding: 0 2px; }
</style>
