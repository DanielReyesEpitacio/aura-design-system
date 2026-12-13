<script setup lang="ts">
import { reactive, ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import {
  AuTextField, AuTextarea, AuSelect, AuCombobox, AuNumberField, AuCheckbox, AuSwitch, AuRadioGroup,
  AuFormField, AuButton, AuBanner, AuDivider, AuSegmented, AuForm, AuOtp, useToast,
  type SubmitEventPromise, type ValidateOn,
} from '../../../components'

const toast = useToast()
const req = (v: unknown) => !!v || 'Campo obligatorio'

/* Alta de cliente con AuForm */
const client = reactive({ name: '', email: '', nif: '', country: 'es', type: 'company', terms: false })
const clientValid = ref<boolean | null>(null)
const summary = ref<string[]>([])
const rules = {
  name: [req],
  nif: [req, (v: unknown) => /^[A-Z0-9]{9}$/i.test(String(v)) || '9 caracteres alfanuméricos'],
  email: [req, (v: unknown) => /.+@.+\..+/.test(String(v)) || 'Correo no válido'],
  country: [req],
  terms: [(v: unknown) => !!v || 'Hay que aceptar las condiciones'],
}
async function submitClient(e: SubmitEventPromise) {
  const { valid, errors } = await e
  summary.value = errors.map((x) => x.id)
  if (valid) toast.success('Cliente creado', client.name)
}

/* API completa */
const apiForm = ref<InstanceType<typeof AuForm>>()
const apiValid = ref<boolean | null>(null)
const apiOn = ref<ValidateOn>('input')
const fastFail = ref(false)
const apiUser = ref('')
const apiPin = ref('')
const serverError = ref<string[]>([])
const taken = ['admin', 'root', 'aura']
const checkUser = (v: unknown) =>
  new Promise<true | string>((resolve) => setTimeout(() => resolve(!taken.includes(String(v)) || 'Ese usuario ya existe'), 400))
const result = ref('')
async function runValidate() {
  const r = await apiForm.value!.validate()
  result.value = r.valid ? 'validate() → válido' : `validate() → ${r.errors.map((e) => `${e.id}: ${e.errorMessages[0]}`).join(' · ')}`
}

/* Ajustes en línea */
const s = reactive({ name: 'API pública', region: 'eu-west', replicas: 3 as number | null, autoscale: true, log: 'info', tags: ['producción'] })

/* Filtros */
const f = reactive({ q: '', status: 'all', owner: undefined as string | undefined, from: 0 as number | null })

const codeForm = `<AuForm v-model="valid" @submit.prevent="submit">
  <AuTextField v-model="client.name" name="name" label="Nombre" :rules="[v => !!v || 'Campo obligatorio']" />
  <AuTextField v-model="client.email" name="email" label="Correo" :rules="emailRules" />
  <AuCheckbox v-model="client.terms" name="terms" label="Acepto…" :rules="[v => !!v || 'Hay que aceptarlas']" />
  <AuButton type="reset">Limpiar</AuButton>
  <AuButton color="primary" type="submit">Crear cliente</AuButton>
</AuForm>

<script setup lang="ts">
// El evento de submit también es una promesa con el resultado
async function submit(e: SubmitEventPromise) {
  const { valid, errors } = await e   // errors: [{ id, errorMessages }]
  if (valid) guardar()
}
<\/script>`

const codeApi = `<AuForm ref="form" v-model="valid" :validate-on="validateOn" :fast-fail="fastFail">
  <AuTextField
    v-model="user" name="user" label="Usuario"
    hint="Entre 3 y 16 caracteres"
    :rules="[v => !!v || 'Obligatorio', v => v.length >= 3 || 'Mínimo 3', checkUser /* async */]"
    :error-messages="serverError"
  />
  <AuOtp v-model="pin" name="pin" :length="4" :rules="[v => v.length === 4 || 'PIN incompleto']" />
</AuForm>

form.value.validate()        // → { valid, errors }
form.value.reset()           // vacía los campos y la validación
form.value.resetValidation() // sólo quita los errores`
</script>

<template>
  <DocPage
    category="Patrones"
    title="Formularios"
    description="Cómo combinar los controles en formularios reales: alta con validación, ajustes con etiquetas a la izquierda, filtros en línea y formulario en una columna para flujos móviles."
    :components="['AuForm', 'AuFormField', 'AuTextField', 'AuSelect', 'AuCheckbox', 'AuBanner']"
    :primitives="['InputRoot']"
    :dos="['Una columna en general; dos sólo para campos cortos relacionados (nombre/apellidos).', 'Al enviar con errores, muestra un resumen arriba y marca cada campo.', 'Marca lo opcional, no lo obligatorio, si casi todo es obligatorio.']"
    :donts="['No pongas el botón de enviar lejos del último campo.', 'No resetees el formulario si falla el envío.', 'No uses formularios en tres columnas.']"
  >
    <Example title="Alta con validación" description="AuForm recoge los campos de dentro. Envía vacío: cada campo marca su error y arriba sale el resumen. «Cancelar» es un botón type=reset." :code="codeForm">
      <AuForm v-model="clientValid" class="fm" @submit.prevent="submitClient" @reset="summary = []">
        <AuBanner v-if="summary.length" type="error" title="Revisa los campos marcados.">{{ summary.length }} campo(s) con errores: {{ summary.join(', ') }}</AuBanner>
        <AuSegmented v-model="client.type" :options="[{ label: 'Empresa', value: 'company' }, { label: 'Particular', value: 'person' }]" />
        <div class="fm__grid">
          <AuTextField v-model="client.name" name="nombre" :label="client.type === 'company' ? 'Razón social' : 'Nombre completo'" :rules="rules.name" />
          <AuTextField v-model="client.nif" name="nif" label="NIF" mono placeholder="B12345678" :rules="rules.nif" />
          <AuTextField v-model="client.email" name="correo" label="Correo de facturación" icon="mail" :rules="rules.email" />
          <AuSelect v-model="client.country" name="país" label="País" :rules="rules.country" :options="[{ label: 'España', value: 'es' }, { label: 'México', value: 'mx' }, { label: 'Argentina', value: 'ar' }, { label: 'Colombia', value: 'co' }]" />
        </div>
        <AuTextarea label="Notas internas (opcional)" name="notas" :rows="3" />
        <AuCheckbox v-model="client.terms" name="condiciones" label="El cliente acepta las condiciones del servicio" :rules="rules.terms" />
        <AuDivider />
        <footer class="fm__footer">
          <span class="fm__state">v-model: <code>{{ clientValid }}</code></span>
          <AuButton type="reset">Cancelar</AuButton>
          <AuButton color="primary" type="submit">Crear cliente</AuButton>
        </footer>
      </AuForm>
    </Example>

    <Example title="API de validación" description="Igual que Vuetify: validate-on (input, blur, submit, invalid-input + lazy/eager), reglas async, error-messages externos, fast-fail y los métodos validate(), reset() y resetValidation()." :code="codeApi">
      <div class="fm">
        <div class="fm-filters">
          <AuSelect v-model="apiOn" label="validate-on" :options="(['input', 'blur', 'submit', 'invalid-input', 'lazy', 'eager'] as ValidateOn[]).map((x) => ({ label: x, value: x }))" />
          <AuSwitch v-model="fastFail" label="fast-fail" />
          <AuSwitch :model-value="serverError.length > 0" label="Error del servidor" @update:model-value="serverError = $event ? ['El servidor rechazó este usuario'] : []" />
        </div>
        <AuForm :key="apiOn" ref="apiForm" v-model="apiValid" class="fm" :validate-on="apiOn" :fast-fail="fastFail" @submit.prevent>
          <AuTextField
            v-model="apiUser"
            name="usuario"
            label="Usuario"
            hint="Entre 3 y 16 caracteres. Prueba «admin» (regla async)."
            :rules="[(v: string) => !!v || 'Obligatorio', (v: string) => v.length >= 3 || 'Mínimo 3 caracteres', (v: string) => v.length <= 16 || 'Máximo 16', checkUser]"
            :error-messages="serverError"
          />
          <AuOtp v-model="apiPin" name="pin" label="PIN" :length="4" :rules="[(v: string) => v.length === 4 || 'PIN incompleto']" />
          <footer class="fm__footer">
            <span class="fm__state">v-model: <code>{{ apiValid }}</code><template v-if="result"> · {{ result }}</template></span>
            <AuButton @click="apiForm?.resetValidation(); result = ''">resetValidation()</AuButton>
            <AuButton @click="apiForm?.reset(); result = ''">reset()</AuButton>
            <AuButton color="primary" @click="runValidate">validate()</AuButton>
          </footer>
        </AuForm>
      </div>
    </Example>

    <Example title="Ajustes con etiqueta a la izquierda" description="Para pantallas de configuración con muchos campos: escaneo vertical rápido de las etiquetas.">
      <div class="fm fm--wide">
        <AuFormField label="Nombre del servicio" inline required><AuTextField v-model="s.name" /></AuFormField>
        <AuFormField label="Región" inline hint="Cambiar la región reinicia el servicio."><AuSelect v-model="s.region" :options="[{ label: 'Europa (Irlanda)', value: 'eu-west' }, { label: 'EE. UU. (Virginia)', value: 'us-east' }]" /></AuFormField>
        <AuFormField label="Réplicas" inline><AuNumberField v-model="s.replicas" :min="1" :max="20" style="max-width: 140px" /></AuFormField>
        <AuFormField label="Escalado automático" inline><AuSwitch v-model="s.autoscale" label="Ajustar réplicas según la carga" /></AuFormField>
        <AuFormField label="Nivel de logs" inline><AuRadioGroup v-model="s.log" horizontal :options="[{ label: 'Error', value: 'error' }, { label: 'Info', value: 'info' }, { label: 'Debug', value: 'debug' }]" /></AuFormField>
        <AuFormField label="Etiquetas" inline><AuCombobox v-model="s.tags" multiple :options="['producción', 'crítico', 'interno', 'beta'].map((t) => ({ label: t, value: t }))" /></AuFormField>
        <footer class="fm__footer"><AuButton>Descartar</AuButton><AuButton color="primary" @click="toast.success('Ajustes guardados')">Guardar</AuButton></footer>
      </div>
    </Example>

    <Example title="Filtros en línea" description="Barra sobre una tabla: los cambios se aplican al momento y hay un botón para limpiar." panel>
      <div class="fm-filters">
        <AuTextField v-model="f.q" icon="search" placeholder="Buscar pedidos…" style="width: 240px" />
        <AuSelect v-model="f.status" :options="[{ label: 'Todos los estados', value: 'all' }, { label: 'Pagado', value: 'paid' }, { label: 'Pendiente', value: 'pending' }]" />
        <AuCombobox v-model="f.owner" placeholder="Responsable" :options="[{ label: 'Ana García', value: 'ana' }, { label: 'Luis Martínez', value: 'luis' }]" />
        <AuNumberField v-model="f.from" suffix="€ mín." :min="0" style="width: 140px" />
        <AuButton variant="text" icon="close" @click="Object.assign(f, { q: '', status: 'all', owner: undefined, from: 0 })">Limpiar</AuButton>
      </div>
    </Example>
  </DocPage>
</template>

<style>
.fm { display: flex; flex-direction: column; gap: 14px; width: 100%; max-width: 620px; }
.fm--wide { max-width: 720px; }
.fm__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.fm__footer { display: flex; justify-content: flex-end; align-items: center; gap: 8px; flex-wrap: wrap; }
.fm__state { margin-right: auto; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.fm-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
@media (max-width: 640px) { .fm__grid { grid-template-columns: 1fr; } }
</style>
