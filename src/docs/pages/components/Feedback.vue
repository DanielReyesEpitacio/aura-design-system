<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import {
  AuPullToRefresh, AuBanner, AuButton, AuProgress, AuProgressCircle, AuSpinner, AuSkeleton, AuEmptyState, AuCard, useToast,
} from '../../../components'

const toast = useToast()
const pullItems = ref(['Despliegue #482 completado', 'Nuevo comentario en PR #91', 'Factura de diciembre disponible'])
let pullCount = 0
function onPull({ done }: { done: () => void }) {
  setTimeout(() => {
    pullItems.value = [`Aviso nuevo #${++pullCount}`, ...pullItems.value].slice(0, 6)
    done()
  }, 1200)
}
const codePull = `<AuPullToRefresh @load="({ done }) => recargar().then(done)">
  <ul>…</ul>
</AuPullToRefresh>`
const upload = ref(12)
const timer = setInterval(() => (upload.value = upload.value >= 100 ? 0 : upload.value + 4), 300)
onBeforeUnmount(() => clearInterval(timer))
const loading = ref(true)
const banners = ref({ beta: true })
const alertShown = ref(true)

function undoable() {
  toast.push({ title: '3 elementos archivados', type: 'neutral', action: { label: 'Deshacer', onClick: () => toast.info('Restaurados') } })
}

const codeToast = `const toast = useToast()
toast.success('Cambios guardados')
toast.error('No se pudo conectar', 'Reintentando en 10 s')
toast.push({ title: '3 elementos archivados', action: { label: 'Deshacer', onClick: undo } })

// una vez en la raíz:
<AuToaster />`
</script>

<template>
  <DocPage
    category="Componentes"
    title="Feedback"
    description="Cómo comunica el sistema lo que está pasando: avisos persistentes en la página, notificaciones efímeras, progreso, carga y estados vacíos."
    :components="['AuBanner', 'useToast', 'AuToaster', 'AuProgress', 'AuProgressCircle', 'AuSpinner', 'AuSkeleton', 'AuEmptyState']"
    :primitives="['ProgressRoot', 'ProgressFill']"
    :dos="['Banner para lo que sigue siendo cierto mientras el usuario está en la página.', 'Toast para confirmar acciones; ofrece «Deshacer» cuando sea posible.', 'Skeleton cuando conoces la forma del contenido; spinner cuando no.']"
    :donts="['No uses toasts para errores que requieren acción: usa banner o diálogo.', 'No apiles más de 3–4 toasts.', 'No dejes un estado vacío sin explicar el siguiente paso.']"
  >
    <Example title="Banners" description="Cuatro tonos, con título, acciones y opción de descartar." column>
      <AuBanner type="info" title="Mantenimiento programado.">El sábado de 2:00 a 4:00 la API responderá en modo lectura.<template #actions><a>Más información</a></template></AuBanner>
      <AuBanner type="success" title="Dominio verificado.">Ya puedes enviar correos desde <code>ejemplo.com</code>.</AuBanner>
      <AuBanner type="warning" title="Te quedan 2 días de prueba.">Añade un método de pago para no perder tus proyectos.<template #actions><a>Elegir plan</a></template></AuBanner>
      <AuBanner type="error" title="El último despliegue falló.">Error en la fase de build: <code>Cannot find module 'vue-router'</code>.<template #actions><a>Ver logs</a><a>Reintentar</a></template></AuBanner>
      <AuBanner v-if="banners.beta" type="info" dismissible @dismiss="banners.beta = false">Estás usando la nueva tabla de datos (beta).</AuBanner>
    </Example>

    <Example title="Variantes del banner" description="variant (tonal por defecto, flat, elevated, outlined, text, plain), franja de color con border y border-color, density y elevation." column>
      <AuBanner type="info" variant="flat" title="Flat" text="Relleno del color." />
      <AuBanner type="success" variant="outlined" title="Outlined" text="Solo el borde." />
      <AuBanner type="warning" border="start" title="Franja a la izquierda" text="border=&quot;start&quot; (también top, end y bottom)." />
      <AuBanner type="error" border="top" variant="outlined" title="Franja arriba" text="Con variante outlined." />
      <AuBanner color="primary" variant="elevated" :elevation="3" icon="zap" title="Color propio y sombra" text="Cualquier color del tema o CSS." />
      <AuBanner type="info" variant="text" density="compact" text="variant=&quot;text&quot; y density=&quot;compact&quot;: sin fondo, para notas en línea." />
    </Example>

    <Example title="Banner destacado" description="prominent agranda el icono y centra el contenido; #append para acciones y close-icon/close-label para la X. v-model lo vuelve a mostrar." column>
      <AuBanner v-model="alertShown" type="warning" prominent closable title="Mantenimiento programado" text="El sábado de 02:00 a 04:00 la API puede responder con lentitud.">
        <template #append><AuButton size="sm">Ver detalles</AuButton></template>
      </AuBanner>
      <AuButton v-if="!alertShown" size="sm" @click="alertShown = true">Volver a mostrar</AuButton>
    </Example>

    <Example title="Toasts" description="Notificaciones efímeras abajo a la derecha. Se cierran solas (los errores tardan más) y pausan el contenido detrás." :code="codeToast">
      <AuButton @click="toast.success('Cambios guardados')">Éxito</AuButton>
      <AuButton @click="toast.info('Nueva versión disponible', 'Recarga para actualizar.')">Información</AuButton>
      <AuButton @click="toast.warning('Cuota al 90 %', 'Quedan 1,2 GB de almacenamiento.')">Advertencia</AuButton>
      <AuButton @click="toast.error('No se pudo conectar', 'Reintentando en 10 s')">Error</AuButton>
      <AuButton icon="inbox" @click="undoable">Con acción «Deshacer»</AuButton>
    </Example>

    <Example title="Progreso" description="Determinado cuando sabes cuánto falta; indeterminado cuando no.">
      <div class="doc-grid-2">
        <AuProgress v-model="upload" label="Subiendo backup.tar.gz" show-value />
        <AuProgress label="Preparando entorno…" />
        <AuProgress :model-value="72" label="Almacenamiento" show-value color="warning" />
        <AuProgress :model-value="96" label="Cuota de API" show-value color="error" size="sm" />
      </div>
    </Example>

    <Example title="Progreso circular" description="Para cuotas y objetivos dentro de tarjetas.">
      <AuProgressCircle :value="upload" />
      <AuProgressCircle :value="72" color="warning" :size="64" />
      <AuProgressCircle :value="100" color="success" :size="64"><span>✓</span></AuProgressCircle>
      <AuProgressCircle :value="38" :size="40" :stroke="4" />
    </Example>

    <Example title="Carga" description="Spinner para acciones cortas; skeleton para contenido con forma conocida.">
      <div class="doc-grid-2">
        <AuCard title="Actividad reciente">
          <template #append><AuButton size="sm" variant="text" @click="loading = !loading">{{ loading ? 'Cargar' : 'Reiniciar' }}</AuButton></template>
          <div v-if="loading" class="fb-skel">
            <div v-for="i in 3" :key="i" class="fb-skel__row"><AuSkeleton circle width="28px" height="28px" /><AuSkeleton :lines="2" /></div>
          </div>
          <p v-else style="margin: 0">Lucía desplegó <code>api@2.14.0</code> hace 4 minutos.</p>
        </AuCard>
        <div class="doc-stack">
          <div class="doc-row"><AuSpinner /> Cargando…</div>
          <div class="doc-row"><AuSpinner :size="24" /> <span class="doc-muted">Conectando con el servidor</span></div>
          <AuButton color="primary" loading>Guardando</AuButton>
        </div>
      </div>
    </Example>

    <Example title="Estados vacíos" description="Explican por qué no hay nada y ofrecen el siguiente paso.">
      <div class="doc-grid-2">
        <AuCard padding="none"><AuEmptyState title="Aún no hay proyectos" description="Crea tu primer proyecto o importa uno desde Git." icon="box"><AuButton color="primary" icon="plus">Nuevo proyecto</AuButton><AuButton icon="branch">Importar</AuButton></AuEmptyState></AuCard>
        <AuCard padding="none"><AuEmptyState title="Sin resultados para «facturas 2019»" description="Prueba con otros términos o quita algún filtro." icon="search" compact><AuButton size="sm">Limpiar filtros</AuButton></AuEmptyState></AuCard>
      </div>
    </Example>
    <Example title="Deslizar para actualizar" description="Arrastra la lista hacia abajo (con el dedo o con el ratón) y suelta pasado el umbral: emite load y espera a done()." :code="codePull">
      <AuPullToRefresh style="width: 320px; height: 220px; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg)" @load="onPull">
        <ul style="margin: 0; padding: 0; list-style: none">
          <li v-for="m in pullItems" :key="m" style="padding: 10px 14px; border-bottom: 1px solid var(--au-border)">{{ m }}</li>
        </ul>
      </AuPullToRefresh>
    </Example>
  </DocPage>
</template>

<style>
.fb-skel { display: flex; flex-direction: column; gap: 14px; }
.fb-skel__row { display: flex; gap: 10px; align-items: center; }
</style>
