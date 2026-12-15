<script setup lang="ts">
import { ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import {
  AuVideo, AuCard, AuCardItem, AuCardTitle, AuCardSubtitle, AuCardText, AuCardActions, AuSpacer, AuAvatar, AuAvatarGroup, AuBadge, AuTag, AuKbd, AuDivider, AuIconBtn, AuCheckboxBtn, AuButton, AuMenu, AuIcon, AuProgress,
} from '../../../components'
import { users } from '../../mock'

const cardLoading = ref(true)
const fav = ref(true)
const muted = ref(false)
const pinned = ref(false)
const open = ref(false)
const done = ref(true)
const picked = ref<string[]>(['api'])
const mixed = ref(true)
const status = ref<'on' | 'off'>('on')
const videoSrc = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'
const videoPlaying = ref(false)
const codeVideo = `<AuVideo src="/flor.mp4" aspect-ratio="16/9" v-model:playing="playing"
  :chapters="[{ start: 0, title: 'Capullo' }, { start: 2, title: 'Apertura' }, { start: 4, title: 'Flor' }]" />

<AuVideo variant="background" src="/flor.mp4" height="160">
  <template #overlay><h3>Texto sobre el vídeo</h3></template>
</AuVideo>`
const codeCardProps = `<AuCard title="Plan Pro" subtitle="Facturación mensual" prepend-icon="star"
  text="Incluye 10 usuarios y soporte prioritario.">
  <template #append><AuMenu icon="more" :items="menu" /></template>
  <template #actions>
    <AuSpacer />
    <AuButton variant="text">Cancelar</AuButton>
    <AuButton color="primary">Mejorar</AuButton>
  </template>
</AuCard>`
const codeCardParts = `<AuCard variant="elevated">
  <AuCardItem title="Despliegue #482" subtitle="main · hace 3 min" prepend-icon="play" />
  <AuCardText>Build y tests superados. Listo para producción.</AuCardText>
  <AuCardActions>
    <AuButton variant="text">Ver logs</AuButton>
    <AuSpacer />
    <AuButton color="primary">Promover</AuButton>
  </AuCardActions>
</AuCard>

<AuCard>
  <AuCardTitle>Solo título</AuCardTitle>
  <AuCardSubtitle>Y subtítulo</AuCardSubtitle>
  <AuCardText>Las piezas se pueden usar sueltas.</AuCardText>
</AuCard>`
const codeCardVariants = `<AuCard v-for="v in ['outlined', 'elevated', 'flat', 'tonal', 'text']" :key="v"
  :variant="v" color="primary" :title="v" text="Mismo contenido, otro estilo." />
<AuCard title="Cargando…" :loading="loading" hover />
<AuCard title="Enlace" href="#/tarjetas" prepend-icon="link" />
<AuCard title="Desactivada" disabled />`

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
          <template #append><AuMenu icon="more" :items="[{ label: 'Ampliar' }, { label: 'Ver detalle' }]" /></template>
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

    <Example title="Tarjeta con props y slots" description="title, subtitle, prepend-icon y text arman la tarjeta; #append pone un menú arriba a la derecha y #actions la fila de botones al pie (AuSpacer las lleva a la derecha)." :code="codeCardProps">
      <AuCard title="Plan Pro" subtitle="Facturación mensual" prepend-icon="star" text="Incluye 10 usuarios y soporte prioritario." style="width: 320px">
        <template #append><AuMenu icon="more" :items="[{ label: 'Comparar planes' }, { label: 'Historial' }]" /></template>
        <template #actions>
          <AuSpacer />
          <AuButton variant="text">Cancelar</AuButton>
          <AuButton color="primary">Mejorar</AuButton>
        </template>
      </AuCard>
    </Example>

    <Example title="Tarjeta por piezas" description="AuCardItem, AuCardTitle, AuCardSubtitle, AuCardText y AuCardActions: cada pieza trae su relleno." :code="codeCardParts">
      <AuCard variant="elevated" style="width: 320px">
        <AuCardItem title="Despliegue #482" subtitle="main · hace 3 min" prepend-icon="play" />
        <AuCardText>Build y tests superados. Listo para producción.</AuCardText>
        <AuCardActions>
          <AuButton variant="text">Ver logs</AuButton>
          <AuSpacer />
          <AuButton color="primary">Promover</AuButton>
        </AuCardActions>
      </AuCard>
      <AuCard style="width: 260px">
        <AuCardTitle>Solo título</AuCardTitle>
        <AuCardSubtitle>Y subtítulo</AuCardSubtitle>
        <AuCardText>Las piezas se pueden usar sueltas.</AuCardText>
      </AuCard>
    </Example>

    <Example title="Variantes y estados" description="variant (outlined por defecto, elevated, flat, tonal, text, plain) con color, loading, hover, href/to y disabled." :code="codeCardVariants">
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 12px; width: 100%">
        <AuCard v-for="v in (['outlined', 'elevated', 'flat', 'tonal', 'text'] as const)" :key="v" :variant="v" color="primary" :title="v" text="Mismo contenido, otro estilo." />
        <AuCard title="Cargando…" :loading="cardLoading" hover text="Clic para alternar." link @click="cardLoading = !cardLoading" />
        <AuCard title="Enlace" href="#/tarjetas" prepend-icon="link" text="Es un <a>." />
        <AuCard title="Desactivada" disabled text="Sin interacción." />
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

    <Example title="Atajos: plataforma, secuencias y variantes" description="meta es ⌘ en Mac y Ctrl en el resto; + une teclas, - hace secuencias y un espacio da alternativas. platform y display-mode fuerzan el aspecto." column>
      <div class="doc-row"><span class="doc-muted">Auto:</span><AuKbd keys="meta+shift+p" /></div>
      <div class="doc-row"><span class="doc-muted">Mac:</span><AuKbd keys="meta+alt+shift+enter" platform="mac" /> <span class="doc-muted">PC:</span><AuKbd keys="meta+alt+shift+enter" platform="pc" /></div>
      <div class="doc-row"><span class="doc-muted">Secuencia:</span><AuKbd keys="ctrl+k-ctrl+s" /> <span class="doc-muted">Alternativas:</span><AuKbd keys="meta+k ctrl+/" /></div>
      <div class="doc-row">
        <AuKbd keys="ctrl+s" variant="elevated" /><AuKbd keys="ctrl+s" variant="flat" /><AuKbd keys="ctrl+s" variant="tonal" color="primary" />
        <AuKbd keys="ctrl+s" variant="outlined" /><AuKbd keys="ctrl+s" variant="text" /><AuKbd keys="ctrl+shift+s" variant="contained" />
      </div>
    </Example>

    <Example title="Botones de icono" description="AuIconBtn: v-model:active lo vuelve conmutable con active-icon, active-color y active-variant; size admite xs–xl o px y rotate gira el icono.">
      <AuIconBtn v-model:active="fav" icon="star" active-color="warning" aria-label="Favorito" />
      <AuIconBtn v-model:active="muted" icon="volume" active-icon="volume-off" active-color="error" aria-label="Silenciar" />
      <AuIconBtn v-model:active="pinned" icon="bell" variant="outlined" active-variant="flat" active-color="primary" aria-label="Avisos" />
      <AuIconBtn icon="chevron-down" :rotate="open" aria-label="Desplegar" @click="open = !open" />
      <AuDivider vertical style="height: 20px" />
      <AuIconBtn icon="settings" size="xs" aria-label="xs" />
      <AuIconBtn icon="settings" size="sm" aria-label="sm" />
      <AuIconBtn icon="settings" aria-label="md" />
      <AuIconBtn icon="settings" size="lg" variant="tonal" color="primary" aria-label="lg" />
      <AuIconBtn icon="settings" size="xl" variant="flat" color="primary" aria-label="xl" />
      <AuIconBtn icon="refresh" loading aria-label="Cargando" />
    </Example>

    <Example title="Casilla sola" description="AuCheckboxBtn: sin etiqueta ni mensajes, para tablas y listas. Booleano, true-value/false-value, array con value e indeterminado.">
      <AuCheckboxBtn v-model="done" aria-label="Hecho" />
      <AuCheckboxBtn v-model="status" true-value="on" false-value="off" color="success" aria-label="Estado" />
      <span class="doc-muted">{{ status }}</span>
      <AuDivider vertical style="height: 20px" />
      <AuCheckboxBtn v-model="picked" value="api" aria-label="api" />
      <AuCheckboxBtn v-model="picked" value="web" aria-label="web" />
      <AuCheckboxBtn v-model="picked" value="worker" aria-label="worker" />
      <span class="doc-muted">{{ picked.join(', ') || '—' }}</span>
      <AuDivider vertical style="height: 20px" />
      <AuCheckboxBtn v-model:indeterminate="mixed" :model-value="false" aria-label="Mixto" />
      <AuCheckboxBtn :model-value="true" density="compact" disabled aria-label="Deshabilitada" />
    </Example>

    <Example title="Divisores" column>
      <span>Arriba</span>
      <AuDivider />
      <span>Abajo</span>
      <AuDivider label="o continúa con" />
    </Example>
    <Example title="Vídeo" :description="`Controles propios: progreso con capítulos, tiempo, volumen y pantalla completa. Con el foco: espacio, flechas, M y F. ${videoPlaying ? 'Reproduciendo.' : 'En pausa.'} Vídeo de muestra CC0 de MDN.`" :code="codeVideo" column>
      <AuVideo v-model:playing="videoPlaying" :src="videoSrc" aspect-ratio="16/9" style="max-width: 520px"
        :chapters="[{ start: 0, title: 'Capullo' }, { start: 2, title: 'Apertura' }, { start: 4, title: 'Flor' }]" />
      <AuVideo variant="background" :src="videoSrc" height="140" style="max-width: 520px">
        <template #overlay><div style="display: grid; place-items: center; height: 100%; font-size: 20px; font-weight: 600; text-shadow: 0 1px 8px #000">Vídeo de fondo</div></template>
      </AuVideo>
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
