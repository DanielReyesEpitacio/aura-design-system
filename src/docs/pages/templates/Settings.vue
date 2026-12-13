<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import AppShell from './AppShell.vue'
import {
  AuPageHeader, AuButton, AuTextField, AuTextarea, AuSelect, AuSwitch, AuCheckbox, AuSegmented, AuFormField,
  AuCard, AuAvatar, AuFileDrop, AuBanner, AuBadge, AuDataTable, AuAlertDialog, AuDialog, AuSlider, AuNumberField,
  AuProgress, AuIcon, AuOtp, useToast,
} from '../../../components'
import { useTheme } from '../../../components'
const { name: theme, names: themeNames, preference, change: changeTheme, resolve: resolveTheme } = useTheme()

const toast = useToast()
const section = ref('profile')
const nav = [
  { id: 'profile', label: 'Perfil', icon: 'user' as const },
  { id: 'account', label: 'Cuenta y seguridad', icon: 'lock' as const },
  { id: 'notifications', label: 'Notificaciones', icon: 'bell' as const },
  { id: 'appearance', label: 'Apariencia', icon: 'palette' as const },
  { id: 'billing', label: 'Facturación', icon: 'card' as const },
  { id: 'api', label: 'Claves de API', icon: 'link' as const },
  { id: 'danger', label: 'Zona peligrosa', icon: 'warning' as const },
]

/* perfil con detección de cambios */
const initial = { name: 'Ana García', handle: 'anagarcia', bio: 'Diseñadora de producto en Acme.', lang: 'es', tz: 'Europe/Madrid' }
const profile = reactive({ ...initial })
const dirty = computed(() => (Object.keys(initial) as (keyof typeof initial)[]).some((k) => profile[k] !== initial[k]))
const avatar = ref<File[]>([])
function saveProfile() { Object.assign(initial, profile); toast.success('Perfil actualizado') }
function resetProfile() { Object.assign(profile, initial) }

/* seguridad */
const twoFa = ref(false)
const twoFaDialog = ref(false)
const code = ref('')
watch(twoFa, (v) => { if (v && !code.value) twoFaDialog.value = true })
function confirm2fa() { twoFaDialog.value = false; toast.success('Verificación en dos pasos activada') }
function cancel2fa() { twoFaDialog.value = false; if (code.value.length < 6) twoFa.value = false }
const sessions = [
  { id: 1, device: 'Chrome · Windows', place: 'Madrid, ES', when: 'Ahora', current: true },
  { id: 2, device: 'Safari · iPhone', place: 'Madrid, ES', when: 'Hace 2 h', current: false },
  { id: 3, device: 'Firefox · Linux', place: 'Lisboa, PT', when: 'Hace 3 días', current: false },
]

/* notificaciones */
const notif = reactive({ mentions: true, deploys: true, weekly: false, marketing: false, channel: 'email' as 'email' | 'push' | 'both', digest: 'daily' })

/* apariencia */
const density = ref<'compact' | 'default' | 'comfortable'>('default')
const fontSize = ref(13)
const reduceMotion = ref(false)

/* facturación */
const seats = ref(30)
const invoices = [
  { id: 'FAC-2026-012', date: '1 dic 2026', amount: '290,00 €', status: 'Pagada' },
  { id: 'FAC-2026-011', date: '1 nov 2026', amount: '290,00 €', status: 'Pagada' },
  { id: 'FAC-2026-010', date: '1 oct 2026', amount: '261,00 €', status: 'Pagada' },
]

/* api */
const keys = ref([
  { id: 'k1', name: 'Producción', prefix: 'au_live_8F2k', created: '3 sep 2026', used: 'Hace 5 min' },
  { id: 'k2', name: 'CI', prefix: 'au_live_Q71m', created: '12 oct 2026', used: 'Ayer' },
])
const newKeyOpen = ref(false)
const newKeyName = ref('')
function createKey() {
  if (!newKeyName.value.trim()) return
  keys.value.push({ id: `k${Date.now()}`, name: newKeyName.value, prefix: 'au_live_' + Math.random().toString(36).slice(2, 6), created: 'Hoy', used: 'Nunca' })
  newKeyName.value = ''
  newKeyOpen.value = false
  toast.success('Clave creada', 'Cópiala ahora: no volverás a verla.')
}
const revokeId = ref<string | null>(null)
const revokeOpen = ref(false)

/* zona peligrosa */
const deleteOpen = ref(false)
</script>

<template>
  <AppShell title="Ajustes">
    <div class="set">
      <AuPageHeader title="Ajustes" description="Preferencias personales y del espacio de trabajo." />
      <div class="set__layout">
        <nav class="set__nav" aria-label="Secciones de ajustes">
          <button v-for="n in nav" :key="n.id" type="button" class="set__nav-item" :data-active="section === n.id || undefined" :data-danger="n.id === 'danger' || undefined" @click="section = n.id">
            <AuIcon :name="n.icon" />{{ n.label }}
          </button>
        </nav>

        <div class="set__content">
          <!-- PERFIL -->
          <template v-if="section === 'profile'">
            <AuCard title="Perfil público" subtitle="Visible para los miembros de tu espacio.">
              <div class="set__avatar">
                <AuAvatar :name="profile.name" :size="64" />
                <div style="flex: 1"><AuFileDrop v-model="avatar" accept="image/*" hint="PNG o JPG, máx. 2 MB" /></div>
              </div>
              <div class="set__grid">
                <AuFormField label="Nombre" inline label-width="160px"><AuTextField v-model="profile.name" /></AuFormField>
                <AuFormField label="Usuario" inline label-width="160px" hint="acme.app/@usuario"><AuTextField v-model="profile.handle" mono /></AuFormField>
                <AuFormField label="Biografía" inline label-width="160px"><AuTextarea v-model="profile.bio" :rows="3" :maxlength="160" /></AuFormField>
                <AuFormField label="Idioma" inline label-width="160px"><AuSelect v-model="profile.lang" :options="[{ value: 'es', label: 'Español' }, { value: 'en', label: 'English' }, { value: 'pt', label: 'Português' }]" /></AuFormField>
                <AuFormField label="Zona horaria" inline label-width="160px"><AuSelect v-model="profile.tz" :options="[{ value: 'Europe/Madrid', label: '(UTC+01:00) Madrid' }, { value: 'America/Mexico_City', label: '(UTC−06:00) Ciudad de México' }, { value: 'America/Bogota', label: '(UTC−05:00) Bogotá' }, { value: 'America/Buenos_Aires', label: '(UTC−03:00) Buenos Aires' }]" /></AuFormField>
              </div>
            </AuCard>
            <div v-if="dirty" class="set__savebar">
              <AuIcon name="info" /> Tienes cambios sin guardar.
              <span style="flex: 1" />
              <AuButton @click="resetProfile">Descartar</AuButton>
              <AuButton color="primary" @click="saveProfile">Guardar cambios</AuButton>
            </div>
          </template>

          <!-- CUENTA -->
          <template v-else-if="section === 'account'">
            <AuCard title="Correo y contraseña">
              <div class="set__grid">
                <AuFormField label="Correo" inline label-width="160px"><div class="doc-row"><AuTextField model-value="ana.garcia@ejemplo.com" readonly style="flex: 1" /><AuBadge color="success">Verificado</AuBadge></div></AuFormField>
                <AuFormField label="Contraseña" inline label-width="160px" hint="Cambiada hace 3 meses."><AuButton icon="lock">Cambiar contraseña</AuButton></AuFormField>
              </div>
            </AuCard>
            <AuCard title="Verificación en dos pasos" subtitle="Pide un código de tu app de autenticación al iniciar sesión.">
              <template #actions><AuSwitch v-model="twoFa" /></template>
              <AuBanner v-if="!twoFa" type="warning">Tu cuenta tiene permisos de administración. Recomendamos activar la verificación en dos pasos.</AuBanner>
              <AuBanner v-else type="success">Activada con app de autenticación.</AuBanner>
            </AuCard>
            <AuCard title="Sesiones activas" padding="none">
              <template #actions><AuButton size="sm" variant="text" @click="toast.success('Otras sesiones cerradas')">Cerrar las demás</AuButton></template>
              <AuDataTable hide-default-footer :items-per-page="-1" :headers="[{ key: 'device', title: 'Dispositivo' }, { key: 'place', title: 'Ubicación' }, { key: 'when', title: 'Actividad', width: '18%' }, { key: 'x', title: '', width: '120px', align: 'end' }]" :items="sessions" class="dash__flush">
                <template #item.device="{ item }"><span class="doc-item"><AuIcon :name="item.device.includes('iPhone') ? 'box' : 'cpu'" />{{ item.device }}<AuBadge v-if="item.current" color="primary">Esta sesión</AuBadge></span></template>
                <template #item.x="{ item }"><AuButton v-if="!item.current" size="sm" variant="text" @click="toast.info('Sesión cerrada')">Cerrar</AuButton></template>
              </AuDataTable>
            </AuCard>
          </template>

          <!-- NOTIFICACIONES -->
          <template v-else-if="section === 'notifications'">
            <AuCard title="Qué te notificamos">
              <div class="set__list">
                <div class="set__opt"><div><strong>Menciones y respuestas</strong><p>Cuando alguien te menciona en un comentario.</p></div><AuSwitch v-model="notif.mentions" /></div>
                <div class="set__opt"><div><strong>Despliegues</strong><p>Éxito o fallo de los despliegues de tus proyectos.</p></div><AuSwitch v-model="notif.deploys" /></div>
                <div class="set__opt"><div><strong>Resumen semanal</strong><p>Métricas clave cada lunes.</p></div><AuSwitch v-model="notif.weekly" /></div>
                <div class="set__opt"><div><strong>Novedades del producto</strong><p>Funciones nuevas y consejos. Como mucho una vez al mes.</p></div><AuSwitch v-model="notif.marketing" /></div>
              </div>
            </AuCard>
            <AuCard title="Cómo te las enviamos">
              <div class="set__grid">
                <AuFormField label="Canal" inline label-width="160px"><AuSegmented v-model="notif.channel" :options="[{ value: 'email', label: 'Correo', icon: 'mail' }, { value: 'push', label: 'Push', icon: 'bell' }, { value: 'both', label: 'Ambos' }]" /></AuFormField>
                <AuFormField label="Agrupar" inline label-width="160px"><AuSelect v-model="notif.digest" :options="[{ value: 'instant', label: 'Al momento' }, { value: 'hourly', label: 'Cada hora' }, { value: 'daily', label: 'Una vez al día' }]" /></AuFormField>
              </div>
              <template #footer><AuButton color="primary" @click="toast.success('Preferencias guardadas')">Guardar</AuButton></template>
            </AuCard>
          </template>

          <!-- APARIENCIA -->
          <template v-else-if="section === 'appearance'">
            <AuCard title="Tema">
              <div class="set__themes">
                <button v-for="t in themeNames" :key="t" type="button" class="set__theme" :data-active="(preference !== 'system' && theme === t) || undefined" @click="changeTheme(t)">
                  <span class="set__theme-prev" :data-theme="t"><span /><span /><span /></span>
                  {{ resolveTheme(t).label }}
                </button>
                <button type="button" class="set__theme" :data-active="preference === 'system' || undefined" @click="changeTheme('system')">
                  <span class="set__theme-prev set__theme-prev--system"><span data-theme="light" /><span data-theme="dark" /></span>
                  Sistema
                </button>
              </div>
            </AuCard>
            <AuCard title="Interfaz">
              <div class="set__grid">
                <AuFormField label="Densidad" inline label-width="160px"><AuSegmented v-model="density" :options="[{ value: 'compact', label: 'Compacta' }, { value: 'default', label: 'Normal' }, { value: 'comfortable', label: 'Cómoda' }]" /></AuFormField>
                <AuFormField label="Tamaño de letra" inline label-width="160px" :hint="`${fontSize} px`"><AuSlider v-model="fontSize" :min="11" :max="16" :step="1" /></AuFormField>
                <AuFormField label="Movimiento" inline label-width="160px"><AuCheckbox v-model="reduceMotion" label="Reducir animaciones" /></AuFormField>
              </div>
            </AuCard>
          </template>

          <!-- FACTURACIÓN -->
          <template v-else-if="section === 'billing'">
            <AuCard title="Plan Equipo" subtitle="290 € / mes · se renueva el 1 ene 2027">
              <template #actions><AuButton size="sm">Cambiar plan</AuButton></template>
              <div class="set__grid">
                <AuProgress :model-value="93" label="Asientos usados · 28 de 30" show-value color="error" />
                <AuFormField label="Asientos" inline label-width="160px" :hint="`${(seats * 9.67).toLocaleString('es', { maximumFractionDigits: 0 })} € / mes`"><AuNumberField v-model="seats" :min="1" :max="500" style="width: 140px" /></AuFormField>
              </div>
            </AuCard>
            <AuCard title="Método de pago">
              <div class="doc-row"><AuIcon name="card" :size="20" /><span>Visa terminada en 4242 · caduca 08/28</span><span style="flex: 1" /><AuButton size="sm" variant="text">Actualizar</AuButton></div>
            </AuCard>
            <AuCard title="Facturas" padding="none">
              <AuDataTable hide-default-footer :items-per-page="-1" :headers="[{ key: 'id', title: 'Factura', mono: true }, { key: 'date', title: 'Fecha' }, { key: 'amount', title: 'Importe', align: 'end' }, { key: 'status', title: 'Estado' }, { key: 'dl', title: '', width: '56px' }]" :items="invoices" class="dash__flush">
                <template #item.status="{ value }"><AuBadge color="success">{{ value }}</AuBadge></template>
                <template #item.dl><AuButton size="sm" variant="text" icon-only icon="download" aria-label="Descargar" /></template>
              </AuDataTable>
            </AuCard>
          </template>

          <!-- API -->
          <template v-else-if="section === 'api'">
            <AuCard title="Claves de API" subtitle="Dan acceso completo a tu espacio. No las compartas." padding="none">
              <template #actions><AuButton size="sm" color="primary" icon="plus" @click="newKeyOpen = true">Crear clave</AuButton></template>
              <AuDataTable hide-default-footer :items-per-page="-1" :headers="[{ key: 'name', title: 'Nombre' }, { key: 'prefix', title: 'Clave', mono: true }, { key: 'created', title: 'Creada' }, { key: 'used', title: 'Último uso' }, { key: 'x', title: '', width: '100px', align: 'end' }]" :items="keys" class="dash__flush">
                <template #item.prefix="{ value }">{{ value }}••••••••</template>
                <template #item.x="{ item }"><AuButton size="sm" variant="text" @click="revokeId = item.id; revokeOpen = true">Revocar</AuButton></template>
              </AuDataTable>
            </AuCard>
          </template>

          <!-- ZONA PELIGROSA -->
          <template v-else>
            <div class="set__danger">
              <div class="set__opt"><div><strong>Transferir propiedad</strong><p>Otra persona pasará a ser propietaria del espacio.</p></div><AuButton>Transferir</AuButton></div>
              <div class="set__opt"><div><strong>Exportar todos los datos</strong><p>Archivo ZIP con proyectos, miembros y auditoría.</p></div><AuButton icon="download">Exportar</AuButton></div>
              <div class="set__opt"><div><strong>Eliminar espacio de trabajo</strong><p>Se borrarán todos los proyectos de forma permanente.</p></div><AuButton color="error" @click="deleteOpen = true">Eliminar</AuButton></div>
            </div>
          </template>
        </div>
      </div>
    </div>

    <AuDialog v-model="twoFaDialog" title="Activar verificación en dos pasos" description="Escanea el código QR con tu app y escribe el código de 6 dígitos." :width="420">
      <div class="set__qr"><div class="set__qr-box" aria-label="Código QR de ejemplo" /></div>
      <div style="display: flex; justify-content: center"><AuOtp v-model="code" :separator-after="3" @complete="confirm2fa" /></div>
      <template #footer>
        <AuButton @click="cancel2fa">Cancelar</AuButton>
        <AuButton color="primary" :disabled="code.length < 6" @click="confirm2fa">Verificar</AuButton>
      </template>
    </AuDialog>
    <AuDialog v-model="newKeyOpen" title="Crear clave de API" :width="420">
      <AuFormField label="Nombre" hint="Para reconocerla, p. ej. «Staging»."><AuTextField v-model="newKeyName" placeholder="Staging" /></AuFormField>
      <template #footer="{ close }"><AuButton @click="close">Cancelar</AuButton><AuButton color="primary" :disabled="!newKeyName.trim()" @click="createKey">Crear</AuButton></template>
    </AuDialog>
    <AuAlertDialog v-model="revokeOpen" title="¿Revocar esta clave?" description="Las integraciones que la usen dejarán de funcionar al instante." confirm-text="Revocar" @confirm="keys = keys.filter((k) => k.id !== revokeId); toast.success('Clave revocada')" />
    <AuAlertDialog v-model="deleteOpen" title="¿Eliminar el espacio «Acme»?" description="Se borrarán 14 proyectos, 28 miembros y todo el historial. No se puede deshacer." confirm-text="Eliminar definitivamente" @confirm="toast.error('Ejemplo: no se ha eliminado nada')" />
  </AppShell>
</template>

<style>
.set { padding: 20px 24px 40px; max-width: 1100px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
.set__layout { display: grid; grid-template-columns: 210px 1fr; gap: 24px; align-items: start; }
@media (max-width: 860px) { .set__layout { grid-template-columns: 1fr; } }
.set__nav { display: flex; flex-direction: column; gap: 2px; position: sticky; top: 0; }
.set__nav-item { display: flex; align-items: center; gap: 8px; height: 30px; padding: 0 10px; border: 0; border-radius: var(--au-radius-md); background: none; color: var(--au-text); font: inherit; text-align: left; cursor: pointer; }
.set__nav-item:hover { background: var(--au-bg-hover); }
.set__nav-item[data-active] { background: var(--au-bg-selected); }
.set__nav-item[data-danger] { color: var(--au-error); }
.set__content { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.set__grid { display: flex; flex-direction: column; gap: 14px; }
.set__avatar { display: flex; gap: 16px; align-items: center; margin-bottom: 16px; }
.set__savebar { position: sticky; bottom: 16px; display: flex; align-items: center; gap: 8px; padding: 10px 14px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); background: var(--au-bg-elevated); box-shadow: var(--au-shadow-popup); }
.set__list { display: flex; flex-direction: column; }
.set__opt { display: flex; align-items: center; gap: 16px; padding: 12px 0; border-top: 1px solid var(--au-border); }
.set__opt:first-child { border-top: 0; padding-top: 0; }
.set__opt > div { flex: 1; }
.set__opt p { margin: 2px 0 0; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.set__danger { border: 1px solid var(--au-error-border); border-radius: var(--au-radius-lg); padding: 16px; background: var(--au-bg-panel); }
.set__themes { display: flex; flex-wrap: wrap; gap: 12px; }
.set__theme-prev.set__theme-prev--system { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr; padding: 0; overflow: hidden; gap: 0; }
.set__theme-prev.set__theme-prev--system > span { border: 0 !important; border-radius: 0 !important; width: auto !important; background: var(--au-bg-canvas) !important; grid-row: auto !important; }
.set__theme { display: flex; flex-direction: column; gap: 8px; align-items: center; padding: 8px; border: 2px solid transparent; border-radius: var(--au-radius-lg); background: none; color: var(--au-text); font: inherit; cursor: pointer; }
.set__theme[data-active] { border-color: var(--au-accent); }
.set__theme-prev { display: grid; grid-template-columns: 30px 1fr; grid-template-rows: 14px 1fr; gap: 4px; width: 150px; height: 96px; padding: 6px; border-radius: var(--au-radius-md); border: 1px solid var(--au-border-strong); background: var(--au-bg-canvas); }
.set__theme-prev > span { border-radius: 3px; background: var(--au-bg-panel); border: 1px solid var(--au-border); }
.set__theme-prev > span:first-child { grid-row: 1 / -1; }
.set__theme-prev > span:nth-child(2) { background: var(--au-accent); border: 0; width: 50%; }
.set__qr { display: flex; justify-content: center; margin-bottom: 16px; }
.set__qr-box { width: 132px; height: 132px; border-radius: var(--au-radius-md); background: repeating-conic-gradient(var(--au-text) 0 25%, var(--au-bg-panel) 0 50%) 0 0 / 22px 22px; border: 8px solid var(--au-bg-panel); outline: 1px solid var(--au-border-strong); }
</style>
