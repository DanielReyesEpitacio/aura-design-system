<script setup lang="ts">
import { computed, ref } from 'vue'
import DocPage from '../../DocPage.vue'
import { AuIcon, AuTextField, icons, useToast, type IconName } from '../../../components'

const q = ref('')
const names = computed(() => (Object.keys(icons) as IconName[]).filter((n) => n.includes(q.value.toLowerCase())))
const toast = useToast()
async function copy(n: string) {
  await navigator.clipboard.writeText(`<AuIcon name="${n}" />`)
  toast.success('Copiado', `<AuIcon name="${n}" />`)
}
</script>

<template>
  <DocPage
    category="Fundamentos"
    title="Iconos"
    :description="`Set propio de ${Object.keys(icons).length} iconos lineales de 16×16 con trazo de 1,25px. Heredan el color del texto (currentColor). Haz clic para copiar.`"
    :dos="['Usa 16px en controles y 14px dentro de chips y celdas.', 'Acompaña los iconos sueltos con aria-label o tooltip.', 'Colorea iconos de estado con su token (success, warning…).']"
    :donts="['No mezcles iconos de otros sets con distinto trazo.', 'No uses un icono como única señal de un estado crítico.']"
  >
    <AuTextField v-model="q" icon="search" placeholder="Buscar icono…" style="max-width: 320px" />
    <div class="ic-grid">
      <button v-for="n in names" :key="n" type="button" class="ic-cell" :title="n" @click="copy(n)">
        <AuIcon :name="n" :size="20" />
        <span>{{ n }}</span>
      </button>
    </div>
  </DocPage>
</template>

<style>
.ic-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(108px, 1fr)); gap: 6px; }
.ic-cell { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 16px 6px 10px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); background: none; color: var(--au-text); cursor: pointer; }
.ic-cell span { font-size: var(--au-text-xs); color: var(--au-text-secondary); max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ic-cell:hover { border-color: var(--au-accent); background: var(--au-accent-subtle); }
</style>
