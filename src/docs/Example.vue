<script setup lang="ts">
import { ref } from 'vue'
import { AuIcon } from '../components'
import { useToast } from '../components/toast'

/** Bloque de documentación: título, explicación, vista previa y código copiable. */
const props = defineProps<{ title: string; description?: string; code?: string; panel?: boolean; center?: boolean; column?: boolean }>()
const showCode = ref(false)
const toast = useToast()

async function copy() {
  await navigator.clipboard.writeText(props.code ?? '')
  toast.success('Código copiado')
}
</script>

<template>
  <section class="ex">
    <header class="ex__head">
      <h3 class="ex__title">{{ title }}</h3>
      <p v-if="description" class="ex__desc">{{ description }}</p>
    </header>
    <div class="ex__box">
      <div class="ex__preview" :class="{ 'ex__preview--panel': panel, 'ex__preview--center': center, 'ex__preview--column': column }">
        <slot />
      </div>
      <template v-if="code">
        <div class="ex__bar">
          <button type="button" class="ex__btn" @click="showCode = !showCode">
            <AuIcon name="file-text" :size="14" /> {{ showCode ? 'Ocultar código' : 'Ver código' }}
          </button>
          <button v-if="showCode" type="button" class="ex__btn" @click="copy"><AuIcon name="copy" :size="14" /> Copiar</button>
        </div>
        <pre v-if="showCode" class="ex__code"><code>{{ code.trim() }}</code></pre>
      </template>
    </div>
  </section>
</template>

<style>
.ex { display: flex; flex-direction: column; gap: 10px; }
.ex__title { margin: 0; font-size: var(--au-text-md); font-weight: var(--au-weight-semibold); }
.ex__desc { margin: 2px 0 0; color: var(--au-text-secondary); max-width: 760px; }
.ex__box { border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); overflow: hidden; background: var(--au-bg-canvas); }
.ex__preview { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding: 24px; }
.ex__preview--panel { background: var(--au-bg-panel); }
.ex__preview--center { justify-content: center; }
.ex__preview--column { flex-direction: column; align-items: stretch; }
.ex__bar { display: flex; gap: 4px; padding: 4px 8px; border-top: 1px solid var(--au-border-strong); background: var(--au-bg-panel); }
.ex__btn { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 8px; border: 0; border-radius: var(--au-radius-md); background: none; color: var(--au-text-secondary); font-size: var(--au-text-sm); cursor: pointer; }
.ex__btn:hover { background: var(--au-bg-hover); color: var(--au-text); }
.ex__code { margin: 0; padding: 14px 16px; max-height: 360px; overflow: auto; border-top: 1px solid var(--au-border-strong); background: var(--au-bg-panel); font-size: var(--au-text-sm); line-height: 1.6; }
</style>
