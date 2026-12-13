<script setup lang="ts">
import { computed, ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import { AuCheckbox, AuSwitch, AuRadioGroup, AuSlider, AuRating, AuCard } from '../../../components'

const perms = ref({ read: true, write: true, del: false, admin: false })
const all = computed(() => Object.values(perms.value).every(Boolean))
const some = computed(() => !all.value && Object.values(perms.value).some(Boolean))
function setAll(v: boolean | undefined) {
  for (const k of Object.keys(perms.value) as (keyof typeof perms.value)[]) perms.value[k] = !!v
}
const notif = ref({ email: true, push: false, digest: true })
const autosave = ref(true)
const plan = ref('team')
const sep = ref('lf')
const volume = ref(60)
const range = ref([20, 80])
const cpu = ref(2)
const score = ref(4)
const half = ref(3.5)
const plans = [
  { label: 'Gratis', value: 'free', price: '0 €', desc: '1 proyecto, 2 colaboradores' },
  { label: 'Equipo', value: 'team', price: '12 €', desc: 'Proyectos ilimitados, 10 colaboradores' },
  { label: 'Empresa', value: 'ent', price: 'A medida', desc: 'SSO, auditoría y soporte dedicado' },
]
</script>

<template>
  <DocPage
    category="Componentes"
    title="Controles"
    description="Casillas, interruptores, radios, sliders y valoración. Cada uno resuelve un tipo de decisión distinto; todos se manejan con teclado y exponen su estado a lectores de pantalla."
    :components="['AuCheckbox', 'AuSwitch', 'AuRadioGroup', 'AuSlider', 'AuRating']"
    :primitives="['CheckboxRoot', 'SwitchRoot', 'RadioGroup', 'SliderRoot', 'RatingRoot']"
    :dos="['Switch para ajustes que se aplican al instante.', 'Checkbox para opciones que se confirman con un botón.', 'Radio cuando hay 2–5 opciones excluyentes que conviene comparar.']"
    :donts="['No uses switch dentro de un formulario con botón «Guardar».', 'No uses un único checkbox para elegir entre dos opciones opuestas.', 'No uses slider cuando el valor exacto importa: usa campo numérico.']"
  >
    <Example title="Checkbox con «seleccionar todo»" description="El estado intermedio indica selección parcial.">
      <div class="doc-stack">
        <AuCheckbox :model-value="all" :indeterminate="some" label="Todos los permisos" @update:model-value="setAll" />
        <div class="ctl-indent doc-stack">
          <AuCheckbox v-model="perms.read" label="Leer repositorios" />
          <AuCheckbox v-model="perms.write" label="Escribir y crear ramas" />
          <AuCheckbox v-model="perms.del" label="Eliminar ramas" />
          <AuCheckbox v-model="perms.admin" label="Administrar ajustes" />
          <AuCheckbox label="Facturación (requiere plan Empresa)" disabled />
        </div>
      </div>
    </Example>

    <Example title="Interruptores de ajustes" description="Se aplican al momento. Etiqueta a la izquierda y descripción debajo en listas de preferencias.">
      <div class="ctl-list">
        <div class="ctl-list__row"><div><strong>Correo</strong><p>Resumen de actividad y menciones.</p></div><AuSwitch v-model="notif.email" /></div>
        <div class="ctl-list__row"><div><strong>Notificaciones push</strong><p>En el escritorio cuando la app está abierta.</p></div><AuSwitch v-model="notif.push" /></div>
        <div class="ctl-list__row"><div><strong>Resumen semanal</strong><p>Los lunes a las 9:00.</p></div><AuSwitch v-model="notif.digest" /></div>
        <div class="ctl-list__row"><div><strong>Guardado automático</strong><p>Gestionado por tu organización.</p></div><AuSwitch v-model="autosave" disabled /></div>
      </div>
    </Example>

    <Example title="Radio" description="Lista vertical por defecto; horizontal para 2–3 opciones cortas.">
      <AuRadioGroup v-model="sep" label="Separador de línea" :options="[{ label: 'LF — Unix y macOS', value: 'lf' }, { label: 'CRLF — Windows', value: 'crlf' }, { label: 'CR — Mac clásico', value: 'cr', disabled: true }]" />
      <AuRadioGroup v-model="sep" horizontal :options="[{ label: 'LF', value: 'lf' }, { label: 'CRLF', value: 'crlf' }]" />
    </Example>

    <Example title="Tarjetas de selección" description="Radio con más contexto: planes, plantillas, métodos de pago.">
      <div class="doc-grid-3">
        <AuCard v-for="p in plans" :key="p.value" interactive :selected="plan === p.value" @click="plan = p.value">
          <div class="ctl-plan">
            <span class="ctl-plan__dot" :data-on="plan === p.value || undefined" />
            <div><strong>{{ p.label }}</strong><p>{{ p.desc }}</p></div>
            <span class="ctl-plan__price">{{ p.price }}</span>
          </div>
        </AuCard>
      </div>
    </Example>

    <Example title="Slider" description="Valor único, rango y valores discretos con marcas.">
      <div class="doc-grid-3">
        <AuSlider v-model="volume" label="Opacidad" show-value :format="(v) => `${v}%`" />
        <AuSlider v-model="range" label="Rango de precio" show-value :min="0" :max="200" :format="(v) => `${v} €`" />
        <AuSlider v-model="cpu" label="vCPU" show-value :min="1" :max="8" :step="1" :marks="[1, 2, 3, 4, 5, 6, 7, 8]" />
      </div>
    </Example>

    <Example title="Valoración" description="Teclado con flechas. Admite medias estrellas y modo solo lectura.">
      <AuRating v-model="score" />
      <span class="doc-muted">{{ score }} / 5</span>
      <AuRating v-model="half" half />
      <AuRating :model-value="4.5" half readonly />
    </Example>
  </DocPage>
</template>

<style>
.ctl-indent { padding-left: 24px; }
.ctl-list { width: 100%; max-width: 520px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); }
.ctl-list__row { display: flex; align-items: center; gap: 16px; padding: 10px 14px; }
.ctl-list__row + .ctl-list__row { border-top: 1px solid var(--au-border); }
.ctl-list__row > div { flex: 1; }
.ctl-list__row p { margin: 2px 0 0; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.ctl-plan { display: flex; gap: 10px; align-items: flex-start; }
.ctl-plan > div { flex: 1; }
.ctl-plan p { margin: 2px 0 0; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.ctl-plan__dot { flex: none; width: 16px; height: 16px; margin-top: 2px; border: 1px solid var(--au-border-control); border-radius: 50%; }
.ctl-plan__dot[data-on] { border: 5px solid var(--au-accent); }
.ctl-plan__price { font-weight: 600; white-space: nowrap; }
</style>
