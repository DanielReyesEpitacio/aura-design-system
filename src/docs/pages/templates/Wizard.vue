<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  AuStepper, AuButton, AuTextField, AuFormField, AuSelect, AuRadioGroup, AuCheckbox, AuCombobox, AuCard, AuIcon,
  AuProperties, AuBanner, AuProgress, AuSegmented, AuTag, useToast,
} from '../../../components'
import { useTheme } from '../../../components'
const { isDark, toggle: toggleTheme } = useTheme()

const router = useRouter()
const toast = useToast()
const step = ref(0)
const steps = computed(() => [
  { label: 'Tu cuenta', description: 'Nombre y rol', error: tried.value[0] && !valid.value[0] },
  { label: 'Organización', description: 'Espacio de trabajo', error: tried.value[1] && !valid.value[1] },
  { label: 'Plan', description: 'Elige cómo empezar' },
  { label: 'Equipo', description: 'Invita a tu gente' },
  { label: 'Revisar', description: 'Confirma y crea' },
])

const data = reactive({
  name: '', role: undefined as string | undefined, goals: [] as string[],
  org: '', slug: '', size: '2-10', region: 'eu-west',
  plan: 'team', billing: 'yearly' as 'monthly' | 'yearly',
  invites: [] as string[], invite: '', terms: false,
})
const tried = ref([false, false, false, false, false])
const valid = computed(() => [
  !!data.name.trim() && !!data.role,
  !!data.org.trim() && /^[a-z0-9-]{3,}$/.test(data.slug),
  true,
  true,
  data.terms,
])
const slugTouched = ref(false)
function onOrg(v: string) {
  data.org = v
  if (!slugTouched.value) data.slug = v.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
function addInvite() {
  const v = data.invite.trim()
  if (/^\S+@\S+\.\S+$/.test(v) && !data.invites.includes(v)) data.invites.push(v)
  data.invite = ''
}
const plans = [
  { id: 'free', name: 'Gratis', price: 0, features: ['3 proyectos', '1 GB', 'Soporte de la comunidad'] },
  { id: 'team', name: 'Equipo', price: 12, features: ['Proyectos ilimitados', '50 GB', 'SSO y auditoría', 'Soporte prioritario'], popular: true },
  { id: 'business', name: 'Empresa', price: 29, features: ['Todo lo de Equipo', '1 TB', 'SLA 99,99 %', 'Gestor de cuenta'] },
]
const price = (p: number) => (data.billing === 'yearly' ? Math.round(p * 0.8) : p)
const selectedPlan = computed(() => plans.find((p) => p.id === data.plan)!)

function next() {
  tried.value[step.value] = true
  if (!valid.value[step.value]) return
  if (step.value < steps.value.length - 1) step.value++
  else finish()
}
const creating = ref(false)
const done = ref(false)
function finish() {
  creating.value = true
  setTimeout(() => { creating.value = false; done.value = true; toast.success('Espacio creado', data.org) }, 1600)
}
const progress = computed(() => ((step.value + (done.value ? 1 : 0)) / steps.value.length) * 100)
</script>

<template>
  <div class="wiz">
    <header class="wiz__top">
      <span class="wiz__logo">AU</span><strong>Acme Cloud</strong>
      <span style="flex: 1" />
      <AuButton variant="text" icon-only :icon="isDark ? 'sun' : 'moon'" aria-label="Cambiar tema" @click="toggleTheme" />
      <AuButton variant="text" @click="router.push('/plantillas/dashboard')">Saltar por ahora</AuButton>
    </header>
    <AuProgress :model-value="progress" size="sm" />

    <div class="wiz__body">
      <aside class="wiz__aside"><AuStepper v-model="step" :steps="steps" vertical clickable /></aside>

      <main class="wiz__main">
        <template v-if="done">
          <div class="wiz__done">
            <span class="wiz__done-icon"><AuIcon name="check" :size="28" /></span>
            <h1>¡Todo listo, {{ data.name.split(' ')[0] }}!</h1>
            <p>Tu espacio <strong>{{ data.org }}</strong> está creado en <code>acme.app/{{ data.slug }}</code>.<br><template v-if="data.invites.length">Hemos enviado {{ data.invites.length }} invitaciones.</template></p>
            <div class="doc-row" style="justify-content: center"><AuButton color="primary" size="lg" icon="arrow-right" @click="router.push('/plantillas/dashboard')">Ir al dashboard</AuButton></div>
          </div>
        </template>

        <template v-else>
          <!-- 1 -->
          <section v-if="step === 0" class="wiz__step">
            <h1>Cuéntanos sobre ti</h1>
            <p class="wiz__lead">Lo usaremos para personalizar tu experiencia.</p>
            <AuFormField label="Nombre completo" required :error="tried[0] && !data.name.trim() ? 'Escribe tu nombre.' : ''"><AuTextField v-model="data.name" placeholder="Ana García" /></AuFormField>
            <AuFormField label="¿Cuál es tu rol?" required :error="tried[0] && !data.role ? 'Elige un rol.' : ''">
              <AuSelect v-model="data.role" placeholder="Selecciona un rol" :options="[{ value: 'eng', label: 'Ingeniería', icon: 'terminal' }, { value: 'design', label: 'Diseño', icon: 'palette' }, { value: 'product', label: 'Producto', icon: 'box' }, { value: 'data', label: 'Datos', icon: 'chart' }, { value: 'other', label: 'Otro' }]" />
            </AuFormField>
            <AuFormField label="¿Qué quieres conseguir?" hint="Elige todas las que apliquen.">
              <div class="wiz__goals">
                <AuTag v-for="g in ['Desplegar apps', 'Monitorizar servicios', 'Colaborar en código', 'Analizar datos', 'Automatizar tareas']" :key="g" clickable :selected="data.goals.includes(g)" @click="data.goals = data.goals.includes(g) ? data.goals.filter((x) => x !== g) : [...data.goals, g]">{{ g }}</AuTag>
              </div>
            </AuFormField>
          </section>

          <!-- 2 -->
          <section v-else-if="step === 1" class="wiz__step">
            <h1>Crea tu organización</h1>
            <p class="wiz__lead">Un espacio compartido para tus proyectos y tu equipo.</p>
            <AuFormField label="Nombre de la organización" required :error="tried[1] && !data.org.trim() ? 'Obligatorio.' : ''"><AuTextField :model-value="data.org" placeholder="Acme S.L." @update:model-value="onOrg" /></AuFormField>
            <AuFormField label="URL" required :error="tried[1] && !/^[a-z0-9-]{3,}$/.test(data.slug) ? 'Mínimo 3 caracteres: minúsculas, números y guiones.' : ''" hint="Podrás cambiarla más adelante.">
              <AuTextField v-model="data.slug" mono placeholder="acme" @update:model-value="slugTouched = true"><template #append-inner><span class="doc-muted">.acme.app</span></template></AuTextField>
            </AuFormField>
            <AuFormField label="Tamaño del equipo"><AuSegmented v-model="data.size" :options="[{ value: '1', label: 'Solo yo' }, { value: '2-10', label: '2–10' }, { value: '11-50', label: '11–50' }, { value: '50+', label: '50+' }]" /></AuFormField>
            <AuFormField label="Región de datos" hint="Dónde se almacenan tus datos. No se puede cambiar después.">
              <AuRadioGroup v-model="data.region" :options="[{ value: 'eu-west', label: 'Europa (Fráncfort)' }, { value: 'us-east', label: 'EE. UU. (Virginia)' }, { value: 'sa-east', label: 'Sudamérica (São Paulo)' }]" />
            </AuFormField>
          </section>

          <!-- 3 -->
          <section v-else-if="step === 2" class="wiz__step wiz__step--wide">
            <h1>Elige un plan</h1>
            <p class="wiz__lead">14 días gratis en cualquier plan de pago. Sin tarjeta.</p>
            <AuSegmented v-model="data.billing" :options="[{ value: 'monthly', label: 'Mensual' }, { value: 'yearly', label: 'Anual · −20 %' }]" />
            <div class="wiz__plans">
              <AuCard v-for="p in plans" :key="p.id" interactive :selected="data.plan === p.id" role="radio" :aria-checked="data.plan === p.id" tabindex="0" @click="data.plan = p.id" @keydown.enter="data.plan = p.id">
                <div class="wiz__plan-head"><strong>{{ p.name }}</strong><AuTag v-if="p.popular" dot="var(--au-accent)">Popular</AuTag></div>
                <div class="wiz__price"><span>{{ price(p.price) }} €</span> / usuario / mes</div>
                <ul class="wiz__features"><li v-for="f in p.features" :key="f"><AuIcon name="check" :size="14" />{{ f }}</li></ul>
              </AuCard>
            </div>
          </section>

          <!-- 4 -->
          <section v-else-if="step === 3" class="wiz__step">
            <h1>Invita a tu equipo</h1>
            <p class="wiz__lead">Trabajar juntos es más fácil. Puedes hacerlo más tarde.</p>
            <AuFormField label="Correos electrónicos" hint="Pulsa Intro para añadir cada correo.">
              <div class="doc-row"><AuTextField v-model="data.invite" icon="mail" placeholder="nombre@empresa.com" style="flex: 1" @keydown.enter.prevent="addInvite" /><AuButton @click="addInvite">Añadir</AuButton></div>
            </AuFormField>
            <div v-if="data.invites.length" class="wiz__goals"><AuTag v-for="m in data.invites" :key="m" icon="user" removable @remove="data.invites = data.invites.filter((x) => x !== m)">{{ m }}</AuTag></div>
            <AuFormField label="O conecta tu directorio">
              <AuCombobox v-model="data.invites" multiple icon="users" placeholder="Buscar personas de Google Workspace" :options="['lucia.ruiz@acme.com', 'diego.moreno@acme.com', 'elena.alvarez@acme.com', 'pablo.diaz@acme.com'].map((m) => ({ label: m, value: m }))" />
            </AuFormField>
            <AuBanner type="info">Tu plan {{ selectedPlan.name }} incluye invitados ilimitados durante la prueba.</AuBanner>
          </section>

          <!-- 5 -->
          <section v-else class="wiz__step">
            <h1>Revisa y confirma</h1>
            <p class="wiz__lead">Comprueba que todo está bien antes de crear el espacio.</p>
            <AuCard>
              <AuProperties :items="[
                { key: 'n', label: 'Nombre', value: data.name },
                { key: 'o', label: 'Organización', value: data.org },
                { key: 'u', label: 'URL', value: `${data.slug}.acme.app`, mono: true },
                { key: 'r', label: 'Región', value: data.region, mono: true },
                { key: 'p', label: 'Plan', value: `${selectedPlan.name} · ${price(selectedPlan.price)} €/usuario (${data.billing === 'yearly' ? 'anual' : 'mensual'})` },
                { key: 'i', label: 'Invitaciones', value: data.invites.length ? data.invites.join(', ') : 'Ninguna' },
              ]" />
            </AuCard>
            <AuCheckbox v-model="data.terms" label="Acepto los términos del servicio y la política de privacidad." />
            <p v-if="tried[4] && !data.terms" class="wiz__err">Debes aceptar los términos para continuar.</p>
          </section>

          <footer class="wiz__foot">
            <AuButton v-if="step > 0" icon="arrow-left" @click="step--">Atrás</AuButton>
            <span style="flex: 1" />
            <span class="doc-muted">Paso {{ step + 1 }} de {{ steps.length }}</span>
            <AuButton color="primary" :loading="creating" @click="next">
              {{ step === steps.length - 1 ? 'Crear espacio' : 'Continuar' }}
            </AuButton>
          </footer>
        </template>
      </main>
    </div>
  </div>
</template>

<style>
.wiz { display: flex; flex-direction: column; min-height: 100vh; background: var(--au-bg-canvas); }
.wiz__top { display: flex; align-items: center; gap: 10px; height: 52px; padding: 0 20px; background: var(--au-bg-panel); }
.wiz__logo { display: grid; place-items: center; width: 24px; height: 24px; border-radius: var(--au-radius-md); background: var(--au-accent); color: #fff; font-size: 10px; font-weight: 700; }
.wiz__body { flex: 1; display: grid; grid-template-columns: 280px 1fr; gap: 48px; width: 100%; max-width: 1100px; margin: 0 auto; padding: 40px 24px; box-sizing: border-box; }
@media (max-width: 860px) { .wiz__body { grid-template-columns: 1fr; gap: 24px; } }
.wiz__main { display: flex; flex-direction: column; gap: 24px; min-width: 0; }
.wiz__step { display: flex; flex-direction: column; gap: 18px; max-width: 520px; }
.wiz__step--wide { max-width: none; }
.wiz__step h1, .wiz__done h1 { margin: 0; font-size: var(--au-text-2xl); font-weight: var(--au-weight-semibold); }
.wiz__lead { margin: -10px 0 4px; color: var(--au-text-secondary); }
.wiz__goals { display: flex; flex-wrap: wrap; gap: 6px; }
.wiz__plans { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
.wiz__plan-head { display: flex; align-items: center; justify-content: space-between; }
.wiz__price { margin: 8px 0 12px; color: var(--au-text-secondary); font-size: var(--au-text-sm); }
.wiz__price span { font-size: var(--au-text-xl); font-weight: var(--au-weight-semibold); color: var(--au-text); }
.wiz__features { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font-size: var(--au-text-sm); }
.wiz__features li { display: flex; align-items: center; gap: 6px; }
.wiz__features .au-icon { color: var(--au-success); }
.wiz__foot { display: flex; align-items: center; gap: 12px; padding-top: 20px; border-top: 1px solid var(--au-border); max-width: 720px; }
.wiz__err { margin: -8px 0 0; color: var(--au-error); font-size: var(--au-text-sm); }
.wiz__done { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 48px 0; text-align: center; }
.wiz__done p { margin: 0; color: var(--au-text-secondary); line-height: 1.6; }
.wiz__done-icon { display: grid; place-items: center; width: 56px; height: 56px; border-radius: 50%; background: var(--au-success-bg); color: var(--au-success); }
</style>
