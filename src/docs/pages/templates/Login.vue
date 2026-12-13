<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { AuButton, AuTextField, AuFormField, AuCheckbox, AuDivider, AuOtp, AuBanner, AuIcon, AuTooltip, useToast } from '../../../components'
import { useTheme } from '../../../components'
const { isDark, toggle: toggleTheme } = useTheme()

const router = useRouter()
const toast = useToast()
type View = 'login' | 'otp' | 'forgot' | 'sent' | 'signup'
const view = ref<View>('login')

const email = ref('')
const password = ref('')
const showPw = ref(false)
const remember = ref(true)
const loading = ref(false)
const error = ref('')
const tried = ref(false)
const emailErr = computed(() => (tried.value && !/^\S+@\S+\.\S+$/.test(email.value) ? 'Introduce un correo válido.' : ''))
const pwErr = computed(() => (tried.value && view.value !== 'forgot' && password.value.length < 8 ? 'Mínimo 8 caracteres.' : ''))

/* registro: fuerza de contraseña */
const name = ref('')
const strength = computed(() => {
  const p = password.value
  return [p.length >= 8, /[A-Z]/.test(p) && /[a-z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length
})
const strengthLabel = computed(() => ['Muy débil', 'Débil', 'Aceptable', 'Buena', 'Fuerte'][strength.value])

function submit() {
  tried.value = true
  error.value = ''
  if (emailErr.value || pwErr.value) return
  loading.value = true
  setTimeout(() => {
    loading.value = false
    if (password.value === 'incorrecta') { error.value = 'Correo o contraseña incorrectos.'; return }
    go('otp')
  }, 900)
}

/* 2FA */
const code = ref('')
const otpError = ref('')
const resendIn = ref(30)
let timer: ReturnType<typeof setInterval> | undefined
function startTimer() {
  resendIn.value = 30
  clearInterval(timer)
  timer = setInterval(() => resendIn.value > 0 && resendIn.value--, 1000)
}
onBeforeUnmount(() => clearInterval(timer))
function verify(v = code.value) {
  if (v.length < 6) return
  loading.value = true
  setTimeout(() => {
    loading.value = false
    if (v === '000000') { otpError.value = 'Código incorrecto. Inténtalo de nuevo.'; code.value = ''; return }
    toast.success('Sesión iniciada', `Bienvenida de nuevo`)
    router.push('/plantillas/dashboard')
  }, 700)
}
function go(v: View) {
  view.value = v
  tried.value = false
  error.value = ''
  otpError.value = ''
  if (v === 'otp') startTimer()
}
function forgot() {
  tried.value = true
  if (emailErr.value) return
  view.value = 'sent'
}
function signup() {
  tried.value = true
  if (emailErr.value || pwErr.value || !name.value.trim()) return
  toast.success('Cuenta creada', 'Revisa tu correo para confirmarla.')
  router.push('/plantillas/asistente')
}
</script>

<template>
  <div class="login">
    <div class="login__brand-panel">
      <div class="login__brand"><span class="login__logo">AU</span>Acme Cloud</div>
      <blockquote>
        <p>«Pasamos de cuatro herramientas a una sola. El equipo despliega el doble y duerme mejor.»</p>
        <footer>— Equipo de plataforma, cliente ficticio</footer>
      </blockquote>
      <div class="login__dots"><span /><span /><span /></div>
    </div>

    <div class="login__form-side">
      <div class="login__tools">
        <AuTooltip :text="isDark ? 'Tema claro' : 'Tema oscuro'"><AuButton variant="text" icon-only :icon="isDark ? 'sun' : 'moon'" aria-label="Cambiar tema" @click="toggleTheme" /></AuTooltip>
      </div>

      <div class="login__card">
        <!-- LOGIN -->
        <template v-if="view === 'login'">
          <h1>Inicia sesión</h1>
          <p class="login__sub">¿No tienes cuenta? <a href="#" @click.prevent="go('signup')">Regístrate gratis</a></p>
          <div class="login__sso">
            <AuButton icon="globe">Continuar con Google</AuButton>
            <AuButton icon="branch">Continuar con GitHub</AuButton>
            <AuButton icon="lock">SSO de empresa</AuButton>
          </div>
          <AuDivider label="o con tu correo" />
          <AuBanner v-if="error" type="error">{{ error }}</AuBanner>
          <form class="login__fields" @submit.prevent="submit">
            <AuFormField label="Correo electrónico" :error="emailErr"><AuTextField v-model="email" type="email" icon="mail" placeholder="nombre@empresa.com" autocomplete="username" /></AuFormField>
            <AuFormField label="Contraseña" :error="pwErr">
              <AuTextField v-model="password" :type="showPw ? 'text' : 'password'" icon="lock" autocomplete="current-password" @keydown.enter="submit">
                <template #append-inner><AuButton size="sm" variant="text" icon-only :icon="showPw ? 'eye-off' : 'eye'" :aria-label="showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'" @click="showPw = !showPw" /></template>
              </AuTextField>
            </AuFormField>
            <div class="login__row">
              <AuCheckbox v-model="remember" label="Recordarme" />
              <a href="#" @click.prevent="go('forgot')">¿Olvidaste la contraseña?</a>
            </div>
            <AuButton color="primary" size="lg" :loading="loading" @click="submit">Iniciar sesión</AuButton>
          </form>
          <p class="login__hint">Demo: cualquier correo y contraseña de 8+ caracteres. Usa «incorrecta» para ver el error.</p>
        </template>

        <!-- 2FA -->
        <template v-else-if="view === 'otp'">
          <span class="login__icon"><AuIcon name="lock" :size="22" /></span>
          <h1>Verificación en dos pasos</h1>
          <p class="login__sub">Escribe el código de 6 dígitos de tu app de autenticación para <strong>{{ email }}</strong>.</p>
          <div class="login__otp"><AuOtp v-model="code" :separator-after="3" @complete="verify" /></div>
          <p v-if="otpError" class="login__err">{{ otpError }}</p>
          <AuButton color="primary" size="lg" :loading="loading" :disabled="code.length < 6" @click="verify()">Verificar</AuButton>
          <p class="login__sub login__center">
            <template v-if="resendIn > 0">Puedes pedir otro código en {{ resendIn }} s</template>
            <a v-else href="#" @click.prevent="startTimer(); toast.info('Código reenviado')">Enviar un código por SMS</a>
          </p>
          <AuButton variant="text" icon="arrow-left" @click="go('login')">Volver</AuButton>
          <p class="login__hint">Demo: «000000» simula un código incorrecto.</p>
        </template>

        <!-- OLVIDO -->
        <template v-else-if="view === 'forgot'">
          <h1>Restablecer contraseña</h1>
          <p class="login__sub">Te enviaremos un enlace para crear una nueva.</p>
          <AuFormField label="Correo electrónico" :error="emailErr"><AuTextField v-model="email" type="email" icon="mail" placeholder="nombre@empresa.com" @keydown.enter="forgot" /></AuFormField>
          <AuButton color="primary" size="lg" @click="forgot">Enviar enlace</AuButton>
          <AuButton variant="text" icon="arrow-left" @click="go('login')">Volver a iniciar sesión</AuButton>
        </template>

        <template v-else-if="view === 'sent'">
          <span class="login__icon login__icon--ok"><AuIcon name="mail" :size="22" /></span>
          <h1>Revisa tu correo</h1>
          <p class="login__sub">Si existe una cuenta para <strong>{{ email }}</strong>, recibirás un enlace en unos minutos. Caduca en 30 minutos.</p>
          <AuButton size="lg" @click="go('login')">Volver a iniciar sesión</AuButton>
        </template>

        <!-- REGISTRO -->
        <template v-else>
          <h1>Crea tu cuenta</h1>
          <p class="login__sub">¿Ya tienes cuenta? <a href="#" @click.prevent="go('login')">Inicia sesión</a></p>
          <div class="login__fields">
            <AuFormField label="Nombre" :error="tried && !name.trim() ? 'Obligatorio.' : ''"><AuTextField v-model="name" placeholder="Ana García" /></AuFormField>
            <AuFormField label="Correo de trabajo" :error="emailErr"><AuTextField v-model="email" type="email" icon="mail" placeholder="nombre@empresa.com" /></AuFormField>
            <AuFormField label="Contraseña" :error="pwErr">
              <AuTextField v-model="password" :type="showPw ? 'text' : 'password'" icon="lock" autocomplete="new-password">
                <template #append-inner><AuButton size="sm" variant="text" icon-only :icon="showPw ? 'eye-off' : 'eye'" :aria-label="showPw ? 'Ocultar contraseña' : 'Mostrar contraseña'" @click="showPw = !showPw" /></template>
              </AuTextField>
            </AuFormField>
            <div v-if="password" class="login__strength" :data-s="strength">
              <div><span v-for="i in 4" :key="i" :data-on="i <= strength || undefined" /></div>
              <small>{{ strengthLabel }} · usa mayúsculas, números y símbolos</small>
            </div>
            <AuButton color="primary" size="lg" @click="signup">Crear cuenta</AuButton>
          </div>
          <p class="login__hint">Al registrarte aceptas los términos del servicio y la política de privacidad.</p>
        </template>
      </div>
    </div>
  </div>
</template>

<style>
.login { display: grid; grid-template-columns: minmax(360px, 5fr) 7fr; min-height: 100vh; background: var(--au-bg-panel); }
@media (max-width: 860px) { .login { grid-template-columns: 1fr; } .login__brand-panel { display: none !important; } }
.login__brand-panel { display: flex; flex-direction: column; justify-content: space-between; padding: 40px; color: #fff; background:
  radial-gradient(circle at 20% 110%, rgb(255 255 255 / 0.14), transparent 50%),
  linear-gradient(150deg, #2b5fd9, #1b3a8c 60%, #14275e); }
.login__brand { display: flex; align-items: center; gap: 10px; font-weight: 600; font-size: var(--au-text-lg); }
.login__logo { display: grid; place-items: center; width: 28px; height: 28px; border-radius: var(--au-radius-md); background: rgb(255 255 255 / 0.18); font-size: 11px; font-weight: 700; }
.login__brand-panel blockquote { margin: 0; max-width: 420px; }
.login__brand-panel blockquote p { margin: 0 0 12px; font-size: var(--au-text-xl); line-height: 1.45; }
.login__brand-panel blockquote footer { opacity: 0.75; }
.login__dots { display: flex; gap: 6px; }
.login__dots span { width: 6px; height: 6px; border-radius: 50%; background: rgb(255 255 255 / 0.4); }
.login__dots span:first-child { width: 18px; border-radius: 3px; background: #fff; }
.login__form-side { position: relative; display: grid; place-items: center; padding: 40px 24px; }
.login__tools { position: absolute; top: 12px; right: 12px; }
.login__card { display: flex; flex-direction: column; gap: 14px; width: 100%; max-width: 360px; }
.login__card h1 { margin: 0; font-size: var(--au-text-2xl); font-weight: var(--au-weight-semibold); }
.login__sub { margin: -6px 0 4px; color: var(--au-text-secondary); line-height: 1.5; }
.login__center { text-align: center; margin: 0; }
.login a { color: var(--au-text-link); text-decoration: none; }
.login a:hover { text-decoration: underline; }
.login__sso { display: flex; flex-direction: column; gap: 8px; }
.login__sso .au-button, .login__card > .au-button, .login__fields > .au-button { width: 100%; justify-content: center; }
.login__fields { display: flex; flex-direction: column; gap: 14px; }
.login__row { display: flex; align-items: center; justify-content: space-between; font-size: var(--au-text-sm); }
.login__hint { margin: 4px 0 0; color: var(--au-text-secondary); font-size: var(--au-text-xs); text-align: center; }
.login__icon { display: grid; place-items: center; width: 44px; height: 44px; border-radius: var(--au-radius-lg); background: var(--au-accent-subtle); color: var(--au-accent); }
.login__icon--ok { background: var(--au-success-bg); color: var(--au-success); }
.login__otp { display: flex; justify-content: center; padding: 6px 0; }
.login__err { margin: -6px 0 0; color: var(--au-error); font-size: var(--au-text-sm); text-align: center; }
.login__strength > div { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-bottom: 4px; }
.login__strength > div span { height: 4px; border-radius: 2px; background: var(--au-bg-hover); }
.login__strength[data-s='1'] span[data-on], .login__strength[data-s='0'] span[data-on] { background: var(--au-error); }
.login__strength[data-s='2'] span[data-on] { background: var(--au-warning); }
.login__strength[data-s='3'] span[data-on], .login__strength[data-s='4'] span[data-on] { background: var(--au-success); }
.login__strength small { color: var(--au-text-secondary); font-size: var(--au-text-xs); }
</style>
