<script setup lang="ts">
import { ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import { AuButton, AuTooltip, AuMenu, AuSegmented, AuDivider, useToast } from '../../../components'

const toast = useToast()
const saving = ref(false)
function save() {
  saving.value = true
  setTimeout(() => { saving.value = false; toast.success('Cambios guardados') }, 1400)
}
const bold = ref<string[]>(['b'])
const view = ref('list')

const colors = ['neutral', 'primary', 'success', 'info', 'warning', 'error'] as const
const variants = ['flat', 'elevated', 'tonal', 'outlined', 'text', 'plain'] as const
const codeMatrix = `<!-- color: de qué color es · variant: cómo se pinta -->
<AuButton color="primary">flat (por defecto)</AuButton>
<AuButton color="primary" variant="elevated">elevated</AuButton>
<AuButton color="primary" variant="tonal">tonal</AuButton>
<AuButton color="primary" variant="outlined">outlined</AuButton>
<AuButton color="primary" variant="text">text</AuButton>
<AuButton color="primary" variant="plain">plain</AuButton>

<!-- Cualquier color CSS también vale -->
<AuButton color="#7c5cff">Marca</AuButton>`
const themeColors = ['secondary', 'brand'] as const
const codeThemeColors = `// main.ts: colores propios, uno por tema
createAura({
  theme: {
    themes: {
      light: { colors: { secondary: '#d6336c', brand: '#0f9d8a' } },
      dark: { colors: { secondary: '#f06595', brand: '#38c9b4' } },
    },
  },
})

// Opcional, para que el editor los autocomplete en color="…"
declare module '@quetzalcoders/aura-design-system' {
  interface AuraThemeColors { secondary: string; brand: string }
}

<!-- Y se usan por nombre en cualquier componente -->
<AuButton color="secondary">Secundario</AuButton>
<AuButton color="brand" variant="tonal">Marca</AuButton>
<AuTag color="brand">Nuevo</AuTag>`
const codeSegColor = `<AuSegmented v-model="vista" color="primary" :options="opciones" />
<AuSegmented v-model="vista" color="brand" base-color="brand" :options="opciones" />
<AuSegmented v-model="formato" multiple color="success" :options="formatos" size="sm" />`
const codeVariants = `<AuButton color="primary">Guardar</AuButton>
<AuButton>Cancelar</AuButton>
<AuButton color="error">Eliminar</AuButton>
<AuButton variant="text" icon="settings">Ajustes</AuButton>`
const codeLoading = `<AuButton color="primary" :loading="saving" @click="save">Guardar cambios</AuButton>`
const codeToolbar = `<AuTooltip text="Ejecutar" shortcut="Mayús+F10">
  <AuButton variant="text" icon-only icon="play" aria-label="Ejecutar" />
</AuTooltip>`
</script>

<template>
  <DocPage
    category="Componentes"
    title="Botones"
    description="Disparan acciones. Color y estilo van por separado: color dice qué significa (primary, error…) y variant cómo se pinta (flat, tonal, outlined, text…)."
    :components="['AuButton', 'AuSegmented']"
    :primitives="['ButtonRoot', 'ToggleGroup', 'ToggleRoot']"
    :dos="['Una acción primaria por vista o diálogo, a la derecha del grupo.', 'Verbos concretos: «Guardar cambios», «Crear proyecto».', 'Botones de solo icono siempre con aria-label y tooltip.']"
    :donts="['No pongas dos botones primarios juntos.', 'No uses el color error para acciones reversibles como «Cerrar».', 'No deshabilites sin explicar por qué (usa tooltip o texto de ayuda).']"
  >
    <Example title="Color y variante" description="Cada fila es un color y cada columna una variante. Sin props: neutral + flat, el botón con borde por defecto." :code="codeMatrix" column>
      <div class="btn-matrix">
        <span />
        <code v-for="v in variants" :key="v">{{ v }}</code>
        <template v-for="c in colors" :key="c">
          <code>{{ c }}</code>
          <span v-for="v in variants" :key="v"><AuButton :color="c" :variant="v" size="sm">Botón</AuButton></span>
        </template>
        <code>#7c5cff</code>
        <span v-for="v in variants" :key="v"><AuButton color="#7c5cff" :variant="v" size="sm">Botón</AuButton></span>
      </div>
    </Example>

    <Example title="Colores propios del tema" description="Define colores con nombre en createAura() y úsalos con color=&quot;…&quot;. Cambian solos con el tema (prueba el selector de arriba) y el texto encima se calcula para que se lea." :code="codeThemeColors" column>
      <div v-for="c in themeColors" :key="c" style="display: flex; gap: 8px; align-items: center">
        <code style="width: 80px">{{ c }}</code>
        <AuButton v-for="v in variants" :key="v" :color="c" :variant="v">Botón</AuButton>
      </div>
    </Example>

    <Example title="Jerarquía habitual" description="primary para la acción principal; neutral (por defecto) para el resto; text en barras; error para eliminar." :code="codeVariants">
      <AuButton color="primary">Guardar</AuButton>
      <AuButton>Cancelar</AuButton>
      <AuButton color="error">Eliminar</AuButton>
      <AuButton variant="text" icon="settings">Ajustes</AuButton>
    </Example>

    <Example title="Tamaños" description="sm (24px) para tablas y barras densas, md (28px) por defecto, lg (32px) para llamadas a la acción.">
      <AuButton color="primary" size="sm">Pequeño</AuButton>
      <AuButton color="primary">Mediano</AuButton>
      <AuButton color="primary" size="lg">Grande</AuButton>
      <AuDivider vertical />
      <AuButton size="sm" icon="plus">Añadir</AuButton>
      <AuButton icon="plus">Añadir</AuButton>
      <AuButton size="lg" icon="plus">Añadir</AuButton>
    </Example>

    <Example title="Con icono" description="El icono refuerza la acción; va a la izquierda del texto.">
      <AuButton color="primary" icon="plus">Nuevo proyecto</AuButton>
      <AuButton icon="download">Exportar CSV</AuButton>
      <AuButton icon="refresh">Actualizar</AuButton>
      <AuButton color="error" icon="trash">Eliminar 3 elementos</AuButton>
    </Example>

    <Example title="Estado de carga" description="Mientras una acción asíncrona está en curso, el botón muestra un spinner y no admite más clics." :code="codeLoading">
      <AuButton color="primary" :loading="saving" @click="save">Guardar cambios</AuButton>
      <span class="doc-muted">Haz clic para simular un guardado de 1,4 s.</span>
    </Example>

    <Example title="Deshabilitado" description="Explica el motivo con un tooltip.">
      <AuTooltip text="Completa los campos obligatorios para continuar" placement="top">
        <AuButton color="primary" disabled>Publicar</AuButton>
      </AuTooltip>
      <AuButton disabled>Cancelar</AuButton>
      <AuButton variant="text" icon="trash" disabled>Eliminar</AuButton>
    </Example>

    <Example title="Barra de herramientas" description="Botones de variante text, solo icono, agrupados por función y separados por divisores. Siempre con tooltip y atajo." :code="codeToolbar" panel>
      <div class="btn-toolbar">
        <AuTooltip text="Ejecutar" shortcut="Mayús+F10"><AuButton variant="text" icon-only icon="play" aria-label="Ejecutar" /></AuTooltip>
        <AuTooltip text="Depurar" shortcut="Mayús+F9"><AuButton variant="text" icon-only icon="bug" aria-label="Depurar" /></AuTooltip>
        <AuTooltip text="Detener" shortcut="Ctrl+F2"><AuButton variant="text" icon-only icon="stop" aria-label="Detener" disabled /></AuTooltip>
        <AuDivider vertical />
        <AuTooltip text="Actualizar"><AuButton variant="text" icon-only icon="refresh" aria-label="Actualizar" /></AuTooltip>
        <AuTooltip text="Filtros"><AuButton variant="text" icon-only icon="filter" aria-label="Filtros" selected /></AuTooltip>
        <AuDivider vertical />
        <AuMenu icon="more" :items="[{ label: 'Duplicar', icon: 'copy' }, { label: 'Exportar', icon: 'download' }, { type: 'separator' }, { label: 'Eliminar', icon: 'trash', danger: true }]" />
      </div>
    </Example>

    <Example title="Grupos y botón dividido" description="Acciones relacionadas juntas; la acción principal con un menú de alternativas.">
      <div class="btn-split">
        <AuButton color="primary" icon="upload">Desplegar</AuButton>
        <AuMenu :items="[{ label: 'Desplegar en staging' }, { label: 'Desplegar en producción' }, { type: 'separator' }, { label: 'Programar despliegue…', icon: 'clock' }]">
          <template #activator><AuButton color="primary" icon-only icon="chevron-down" aria-label="Más opciones de despliegue" /></template>
        </AuMenu>
      </div>
      <div class="doc-row">
        <AuButton>Anterior</AuButton>
        <AuButton>Siguiente</AuButton>
      </div>
    </Example>

    <Example title="Botones conmutables" description="AuSegmented sobre ToggleGroup: elección exclusiva (vista) o múltiple (formato).">
      <AuSegmented v-model="view" :options="[{ label: 'Lista', value: 'list', icon: 'menu' }, { label: 'Tablero', value: 'board', icon: 'grid' }, { label: 'Calendario', value: 'cal', icon: 'calendar' }]" />
      <AuSegmented v-model="bold" multiple :options="[{ value: 'b', label: 'N' }, { value: 'i', label: 'K' }, { value: 'u', label: 'S' }]" size="sm" />
      <span class="doc-muted">Vista: {{ view }} · Formato: {{ bold.join(', ') || 'ninguno' }}</span>
    </Example>

    <Example title="Color del segmentado" description="color pinta la opción elegida y base-color el texto de las demás; sin ellos se queda el aspecto neutro. Aceptan colores del sistema, del tema o CSS." :code="codeSegColor">
      <AuSegmented v-model="view" color="primary" :options="[{ label: 'Lista', value: 'list', icon: 'menu' }, { label: 'Tablero', value: 'board', icon: 'grid' }, { label: 'Calendario', value: 'cal', icon: 'calendar' }]" />
      <AuSegmented v-model="view" color="brand" base-color="brand" :options="[{ label: 'Lista', value: 'list' }, { label: 'Tablero', value: 'board' }, { label: 'Calendario', value: 'cal' }]" />
      <AuSegmented v-model="bold" multiple color="success" :options="[{ value: 'b', label: 'N' }, { value: 'i', label: 'K' }, { value: 'u', label: 'S' }]" size="sm" />
    </Example>

    <Example title="Pie de diálogo" description="Orden estándar: secundaria a la izquierda, primaria a la derecha, alineadas al final." panel>
      <div class="btn-footer">
        <AuButton variant="text">Ayuda</AuButton>
        <span style="flex: 1" />
        <AuButton>Cancelar</AuButton>
        <AuButton color="primary">Crear</AuButton>
      </div>
    </Example>
  </DocPage>
</template>

<style>
.btn-matrix { display: grid; grid-template-columns: auto repeat(6, auto); gap: 8px 12px; align-items: center; justify-content: start; }
.btn-matrix code { font-size: var(--au-text-xs); color: var(--au-text-secondary); }
.btn-toolbar { display: flex; align-items: center; gap: 2px; padding: 4px; border-radius: var(--au-radius-md); background: var(--au-bg-canvas); border: 1px solid var(--au-border-strong); }
.btn-split { display: inline-flex; gap: 1px; }
.btn-split > .au-button { border-radius: var(--au-radius-md) 0 0 var(--au-radius-md); }
.btn-split .au-menu__activator-slot .au-button { border-radius: 0 var(--au-radius-md) var(--au-radius-md) 0; }
.btn-footer { display: flex; gap: 8px; width: 100%; max-width: 480px; padding: 12px; border-radius: var(--au-radius-lg); background: var(--au-bg-elevated); box-shadow: var(--au-shadow-popup); }
</style>
