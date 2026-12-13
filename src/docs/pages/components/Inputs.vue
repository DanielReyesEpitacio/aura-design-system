<script setup lang="ts">
import { ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import { AuTextField, AuTextarea, AuNumberField, AuOtp, AuFileDrop, AuButton, AuIcon, useToast } from '../../../components'

const toast = useToast()
const email = ref('')
const emailRules = [(v: unknown) => !!v || 'Obligatorio', (v: unknown) => /.+@.+\..+/.test(String(v)) || 'Introduce un correo válido']
const pass = ref('')
const show = ref(false)
const search = ref('')
const port = ref<number | null>(8080)
const replicas = ref<number | null>(3)
const price = ref<number | null>(49.9)
const desc = ref('')
const otp = ref('')
const files = ref<File[]>([])
const token = 'sk_test_51Hx••••••••••••3fA'

const codeValidate = `<AuTextField
  v-model="email"
  label="Correo"
  icon="mail"
  :rules="[
    v => !!v || 'Obligatorio',
    v => /.+@.+\\..+/.test(v) || 'Introduce un correo válido',
  ]"
/>`
const codeNumber = `<AuNumberField v-model="port" label="Puerto" :min="1" :max="65535" />
<AuNumberField v-model="price" label="Precio" :step="0.5" suffix="€"
  :format="{ minimumFractionDigits: 2 }" />`
</script>

<template>
  <DocPage
    category="Componentes"
    title="Campos de texto"
    description="Entrada de texto libre, números, códigos y archivos. Todos comparten anatomía: etiqueta arriba, control de 28px, ayuda o error debajo. La validación tiene la API de Vuetify: rules, validate-on, error-messages… y se coordina con AuForm."
    :components="['AuTextField', 'AuTextarea', 'AuNumberField', 'AuOtp', 'AuFileDrop']"
    :primitives="['InputRoot', 'InputControl', 'InputError', 'NumberFieldRoot', 'OtpRoot']"
    :dos="['Etiqueta siempre visible; el placeholder sólo da un ejemplo.', 'Valida al escribir después del primer error, no antes.', 'Usa mono para valores técnicos (rutas, claves, puertos).']"
    :donts="['No uses el placeholder como etiqueta.', 'No muestres errores antes de que el usuario interactúe.', 'No uses AuTextField para números: AuNumberField tiene límites y pasos.']"
  >
    <Example title="Básico" description="Etiqueta, texto de ayuda y placeholder de ejemplo.">
      <div class="doc-grid-2">
        <AuTextField label="Nombre del proyecto" placeholder="mi-proyecto" hint="Sólo minúsculas, números y guiones." persistent-hint />
        <AuTextField label="Descripción corta" placeholder="Para qué sirve…" />
      </div>
    </Example>

    <Example title="Validación" description="Las reglas devuelven true o un mensaje. El borde y el texto pasan a rojo con icono." :code="codeValidate">
      <div class="doc-grid-2">
        <AuTextField v-model="email" label="Correo" icon="mail" placeholder="nombre@empresa.com" :rules="emailRules" />
        <AuTextField model-value="80a" label="Puerto" mono validate-on="eager" :rules="[(v: unknown) => /^\d+$/.test(String(v)) || 'Debe ser numérico']" />
      </div>
    </Example>

    <Example title="Con icono y acciones" description="Búsqueda con icono; contraseña con botón para mostrarla; secreto con botón de copiar.">
      <div class="doc-grid-2">
        <AuTextField v-model="search" icon="search" label="Buscar" placeholder="Clientes, pedidos, facturas…">
          <template #append-inner>
            <button v-if="search" class="in-clear" aria-label="Limpiar" @click="search = ''"><AuIcon name="close" :size="14" /></button>
          </template>
        </AuTextField>
        <AuTextField v-model="pass" :type="show ? 'text' : 'password'" icon="lock" label="Contraseña">
          <template #append-inner>
            <button class="in-clear" :aria-label="show ? 'Ocultar' : 'Mostrar'" @click="show = !show"><AuIcon :name="show ? 'eye-off' : 'eye'" :size="14" /></button>
          </template>
        </AuTextField>
        <AuTextField :model-value="token" label="Clave de API (test)" mono readonly>
          <template #append-inner>
            <AuButton size="sm" variant="text" icon="copy" @click="toast.success('Clave copiada')">Copiar</AuButton>
          </template>
        </AuTextField>
        <AuTextField model-value="/usr/local/bin/node" label="Intérprete" mono disabled />
      </div>
    </Example>

    <Example title="Área de texto" description="Con contador de caracteres y límite.">
      <AuTextarea v-model="desc" label="Notas de la versión" placeholder="Describe los cambios…" :maxlength="280" persistent-hint hint="Se mostrará a los usuarios en el registro de cambios." style="width: 100%" />
    </Example>

    <Example title="Números" description="Flechas, rueda del ratón y teclado (↑ ↓, RePág/AvPág). Respeta mínimo, máximo y formato local." :code="codeNumber">
      <div class="doc-grid-3">
        <AuNumberField v-model="port" label="Puerto" :min="1" :max="65535" />
        <AuNumberField v-model="replicas" label="Réplicas" :min="1" :max="20" suffix="pods" />
        <AuNumberField v-model="price" label="Precio" :min="0" :step="0.5" suffix="€" :format="{ minimumFractionDigits: 2, maximumFractionDigits: 2 }" />
      </div>
    </Example>

    <Example title="Código de verificación" description="Pegar el código completo rellena todas las casillas. Emite complete al terminar.">
      <AuOtp v-model="otp" :length="6" :separator-after="3" @complete="toast.success('Código introducido', otp)" />
    </Example>

    <Example title="Carga de archivos" description="Arrastrar y soltar o clic para buscar. Lista los archivos con su tamaño.">
      <AuFileDrop v-model="files" multiple accept=".csv,.xlsx" hint="CSV o XLSX, máximo 10 MB" style="width: 100%" />
    </Example>
  </DocPage>
</template>

<style>
.in-clear { display: grid; place-items: center; width: 20px; height: 20px; padding: 0; border: 0; border-radius: var(--au-radius-sm); background: none; color: var(--au-icon); cursor: pointer; }
.in-clear:hover { background: var(--au-bg-hover); }
</style>
