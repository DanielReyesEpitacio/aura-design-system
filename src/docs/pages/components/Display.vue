<script setup lang="ts">
import { ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import {
  AuCard, AuAvatar, AuAvatarGroup, AuBadge, AuTag, AuKbd, AuDivider, AuButton, AuMenu, AuIcon, AuProgress,
} from '../../../components'
import { users } from '../../mock'

const people = users.slice(0, 9).map((u) => ({ name: u.name }))
const filters = ref(['Activo', 'Plataforma'])
const chips = ref(['frontend', 'urgente', 'v2'])
const pick = ref<string[]>(['Diseño'])
function togglePick(t: string) {
  pick.value = pick.value.includes(t) ? pick.value.filter((x) => x !== t) : [...pick.value, t]
}
</script>

<template>
  <DocPage
    category="Componentes"
    title="Tarjetas, avatares y etiquetas"
    description="Piezas de presentación: contenedores, identidad de personas, estados y metadatos compactos."
    :components="['AuCard', 'AuAvatar', 'AuAvatarGroup', 'AuBadge', 'AuTag', 'AuKbd', 'AuDivider']"
    :primitives="['AvatarRoot', 'AvatarImage', 'AvatarFallback']"
    :dos="['Badge para estados de un objeto; tag para atributos y filtros.', 'Avatares con iniciales y color estable cuando no hay foto.', 'Tarjetas con borde, sin sombra en reposo.']"
    :donts="['No uses badges de colores para categorías arbitrarias: usa tags con punto.', 'No metas tarjetas dentro de tarjetas.', 'No uses más de 3 badges seguidos.']"
  >
    <Example title="Tarjetas" description="Con cabecera, acciones, cuerpo y pie. Variante interactiva para elementos navegables." panel>
      <div class="doc-grid-3">
        <AuCard title="Almacenamiento" subtitle="Plan Equipo" icon="database">
          <template #actions><AuMenu icon="more" :items="[{ label: 'Ampliar' }, { label: 'Ver detalle' }]" /></template>
          <AuProgress :model-value="72" color="warning" show-value label="36 de 50 GB" />
          <template #footer><AuButton size="sm">Gestionar</AuButton></template>
        </AuCard>
        <AuCard interactive>
          <div class="dp-proj">
            <span class="dp-proj__icon"><AuIcon name="box" /></span>
            <div><strong>api-server</strong><p>Actualizado hace 2 h</p></div>
            <AuBadge color="success">En línea</AuBadge>
          </div>
          <div class="dp-proj__foot"><AuAvatarGroup :people="people.slice(0, 5)" :max="3" :size="22" /><span class="doc-muted">3 despliegues hoy</span></div>
        </AuCard>
        <AuCard title="Invitar al equipo" subtitle="Colabora en tiempo real.">
          <p class="doc-muted" style="margin: 0">Los invitados reciben un correo y pueden unirse con su cuenta.</p>
          <template #footer><AuButton size="sm" variant="text">Más tarde</AuButton><AuButton size="sm" color="primary" icon="mail">Invitar</AuButton></template>
        </AuCard>
      </div>
    </Example>

    <Example title="Avatares" description="Imagen o iniciales con color derivado del nombre, tamaños y estado de presencia.">
      <AuAvatar name="Ana García" :size="20" />
      <AuAvatar name="Luis Martínez" :size="28" status="online" />
      <AuAvatar name="María López" :size="36" status="away" />
      <AuAvatar name="Jorge Sánchez" :size="44" status="busy" />
      <AuAvatar name="Equipo Datos" :size="44" square />
      <AuDivider vertical />
      <AuAvatarGroup :people="people" :max="5" />
    </Example>

    <Example title="Badges de estado" description="Cinco tonos. Texto corto, sin iconos.">
      <AuBadge>Borrador</AuBadge>
      <AuBadge color="primary">Nuevo</AuBadge>
      <AuBadge color="success">Activo</AuBadge>
      <AuBadge color="warning">Pendiente</AuBadge>
      <AuBadge color="error">Fallido</AuBadge>
    </Example>

    <Example title="Tags" description="Filtros activos eliminables, etiquetas con punto de color y chips seleccionables.">
      <div class="doc-stack">
        <div class="doc-row"><span class="doc-muted">Filtros:</span><AuTag v-for="f in filters" :key="f" removable @remove="filters = filters.filter((x) => x !== f)">{{ f }}</AuTag><AuButton v-if="!filters.length" size="sm" variant="text" @click="filters = ['Activo', 'Plataforma']">Restaurar</AuButton></div>
        <div class="doc-row"><span class="doc-muted">Etiquetas:</span><AuTag dot="var(--au-chart-1)">Frontend</AuTag><AuTag dot="var(--au-chart-3)">Backend</AuTag><AuTag dot="var(--au-chart-5)">Diseño</AuTag><AuTag v-for="c in chips" :key="c" icon="tag">{{ c }}</AuTag></div>
        <div class="doc-row"><span class="doc-muted">Elegir:</span><AuTag v-for="t in ['Diseño', 'Producto', 'Datos', 'Soporte']" :key="t" clickable :selected="pick.includes(t)" @click="togglePick(t)">{{ t }}</AuTag></div>
      </div>
    </Example>

    <Example title="Atajos de teclado" description="Para ayudas, menús y paletas de comandos.">
      <div class="dp-keys">
        <span>Buscar en todas partes</span><AuKbd keys="Mayús+Mayús" />
        <span>Paleta de comandos</span><AuKbd keys="Ctrl+Mayús+P" />
        <span>Guardar</span><AuKbd keys="Ctrl+S" />
        <span>Cerrar pestaña</span><AuKbd keys="Ctrl+F4" />
      </div>
    </Example>

    <Example title="Divisores" column>
      <span>Arriba</span>
      <AuDivider />
      <span>Abajo</span>
      <AuDivider label="o continúa con" />
    </Example>
  </DocPage>
</template>

<style>
.dp-proj { display: flex; align-items: flex-start; gap: 10px; }
.dp-proj > div { flex: 1; }
.dp-proj p { margin: 2px 0 0; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.dp-proj__icon { display: grid; place-items: center; width: 32px; height: 32px; border-radius: var(--au-radius-md); background: var(--au-accent-subtle); color: var(--au-accent); }
.dp-proj__foot { display: flex; align-items: center; justify-content: space-between; margin-top: 16px; font-size: var(--au-text-sm); }
.dp-keys { display: grid; grid-template-columns: 220px auto; gap: 10px 24px; align-items: center; }
</style>
