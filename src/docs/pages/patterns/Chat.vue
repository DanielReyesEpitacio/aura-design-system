<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import DocPage from '../../DocPage.vue'
import Example from '../../Example.vue'
import {
  AuChat, AuChatHeader, AuChatMessage, AuChatDivider, AuChatTyping, AuChatReply, AuChatReactions, AuChatAttachment,
  AuChatComposer, AuChatListItem, AuIconBtn, AuCard, AuRow, AuCol, AuList, AuBanner, type ChatMessageStatus, type ChatReaction,
} from '../../../components'

// Todo lo de aquí abajo es estado de la demo: los componentes no guardan ni envían nada.
interface Msg { id: number; name: string; text: string; time: string; own?: boolean; status?: ChatMessageStatus; reply?: { name: string; text: string }; reactions?: ChatReaction[] }
const people = [
  { id: 'ana', title: 'Ana López', status: 'online' as const, subtitle: '¿Revisas el PR #91?', time: '10:42', unread: 2 },
  { id: 'dev', title: '#backend', status: undefined, subtitle: 'Luis: desplegado en staging', time: '10:15', unread: 0, muted: true },
  { id: 'mar', title: 'Marta Ruiz', status: 'away' as const, subtitle: 'Perfecto, gracias 🙌', time: 'Ayer', unread: 0, own: true },
  { id: 'ops', title: 'Ops Guardia', status: 'busy' as const, subtitle: 'Alerta resuelta', time: 'Lun', unread: 0, pinned: true },
]
const current = ref('ana')
const draft = ref('')
const replyTo = ref<{ name: string; text: string } | null>(null)
const typing = ref(false)
let nextId = 10
const messages = ref<Msg[]>([
  { id: 1, name: 'Ana López', text: 'Buenos días 👋', time: '10:38' },
  { id: 2, name: 'Ana López', text: 'He subido el PR #91 con el cambio de la paginación del servidor. ¿Le echas un ojo cuando puedas?', time: '10:39' },
  { id: 3, name: 'Tú', own: true, text: 'Claro, en cuanto termine la daily lo miro.', time: '10:40', status: 'read', reactions: [{ emoji: '👍', count: 1 }] },
  { id: 4, name: 'Ana López', text: 'Genial. Te dejo también el informe de rendimiento:', time: '10:42' },
])
const timers: number[] = []
onBeforeUnmount(() => timers.forEach(clearTimeout))
const now = () => new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })

function send(text: string) {
  const msg: Msg = { id: nextId++, name: 'Tú', own: true, text: text.trim(), time: now(), status: 'sending', reply: replyTo.value ?? undefined }
  messages.value.push(msg)
  draft.value = ''
  replyTo.value = null
  const m = messages.value[messages.value.length - 1]!
  timers.push(window.setTimeout(() => (m.status = 'delivered'), 600))
  timers.push(window.setTimeout(() => { m.status = 'read'; typing.value = true }, 1400))
  timers.push(window.setTimeout(() => {
    typing.value = false
    messages.value.push({ id: nextId++, name: 'Ana López', text: 'Recibido 👌', time: now() })
  }, 3000))
}
function toggleReaction(m: Msg, emoji: string) {
  const list = (m.reactions ??= [])
  const r = list.find((x) => x.emoji === emoji)
  if (!r) list.push({ emoji, count: 1, active: true })
  else {
    r.count += r.active ? -1 : 1
    r.active = !r.active
    if (!r.count) list.splice(list.indexOf(r), 1)
  }
}
const composer = ref<InstanceType<typeof AuChatComposer> | null>(null)
function reply(m: Msg) {
  replyTo.value = { name: m.name, text: m.text }
  nextTick(() => composer.value?.focus())
}
const grouped = (i: number) => i > 0 && messages.value[i - 1]!.name === messages.value[i]!.name

// Ejemplos sueltos
const img = `data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#6366f1"/><stop offset="1" stop-color="#06b6d4"/></linearGradient></defs><rect width="320" height="180" fill="url(#g)"/><text x="160" y="98" font-family="sans-serif" font-size="18" fill="white" text-anchor="middle">captura.png</text></svg>')}`
const reactions = ref<ChatReaction[]>([{ emoji: '👍', count: 3, active: true, label: 'Tú, Ana y Luis' }, { emoji: '🎉', count: 1 }, { emoji: '👀', count: 2 }])
function toggleDemo(emoji: string) {
  const r = reactions.value.find((x) => x.emoji === emoji)!
  r.count += r.active ? -1 : 1
  r.active = !r.active
}
const draft2 = ref('Te paso el informe')
const pending = ref([{ name: 'rendimiento-q4.pdf', size: 1840000, type: 'application/pdf', progress: 64 }, { name: 'datos.csv', size: 52000, type: 'text/csv' }])
const sentLog = ref('')
</script>

<template>
  <DocPage
    category="Patrones"
    title="Chat"
    description="Piezas listas para montar un chat o un hilo de comentarios. Son solo presentación: no guardan mensajes, no envían nada y no hablan con ningún servidor. Reciben lo que tienen que pintar por props y avisan con eventos (submit, retry, toggle…); la lógica la pones tú."
    :components="['AuChat', 'AuChatHeader', 'AuChatMessage', 'AuChatDivider', 'AuChatTyping', 'AuChatReply', 'AuChatReactions', 'AuChatAttachment', 'AuChatComposer', 'AuChatListItem']"
    :dos="['Agrupa mensajes seguidos del mismo autor con grouped.', 'Formatea la hora antes de pasarla (time es texto).', 'Vacía el v-model del composer cuando tu envío lo acepte, no antes.']"
    :donts="['No metas llamadas a la API dentro de los componentes: escucha sus eventos.', 'No muestres el estado de lectura en mensajes ajenos.', 'No uses burbujas de color para mensajes ajenos salvo para destacar (bots, avisos).']"
  >
    <Example title="Conversación completa" description="Todas las piezas juntas. La demo simula el envío (enviando → entregado → leído) y una respuesta; esa lógica vive en la página, no en los componentes. Pasa el ratón por un mensaje para responder o reaccionar." column>
      <AuCard padding="none">
        <AuRow no-gutters>
          <AuCol cols="12" md="5" lg="4">
            <AuList nav>
              <AuChatListItem
            v-for="p in people"
            :key="p.id"
            v-bind="p"
            :active="current === p.id"
            :typing="p.id === 'ana' && typing"
                @click="current = p.id"
              />
            </AuList>
          </AuCol>
          <AuCol cols="12" md="7" lg="8">
        <AuChat height="460" :border="false" rounded="0" label="Conversación con Ana López">
          <template #header>
            <AuChatHeader title="Ana López" :subtitle="typing ? 'escribiendo…' : 'En línea'" status="online">
              <template #append>
                <AuIconBtn icon="phone" aria-label="Llamar" />
                <AuIconBtn icon="video" aria-label="Videollamada" />
                <AuIconBtn icon="more" aria-label="Más opciones" />
              </template>
            </AuChatHeader>
          </template>

          <AuChatDivider text="Hoy" />
          <template v-for="(m, i) in messages" :key="m.id">
            <AuChatDivider v-if="i === 3" variant="new" />
            <AuChatMessage v-bind="m" :grouped="grouped(i)">
              <template v-if="m.reply" #reply><AuChatReply v-bind="m.reply" /></template>
              <template v-if="m.id === 4" #attachments>
                <AuChatAttachment name="rendimiento-q4.pdf" :size="1840000" type="application/pdf" href="#" @click.prevent />
              </template>
              <template v-if="m.reactions?.length" #reactions>
                <AuChatReactions :items="m.reactions" @toggle="toggleReaction(m, $event)" />
              </template>
              <template #actions>
                <AuIconBtn icon="reply" size="xs" aria-label="Responder" @click="reply(m)" />
                <AuIconBtn icon="smile" size="xs" aria-label="Reaccionar" @click="toggleReaction(m, '👍')" />
              </template>
            </AuChatMessage>
          </template>
          <AuChatTyping v-if="typing" :names="['Ana']" show-avatar />

          <template #footer>
            <AuChatComposer ref="composer" v-model="draft" @submit="send">
              <template v-if="replyTo" #top><AuChatReply v-bind="replyTo" icon closable @close="replyTo = null" /></template>
            </AuChatComposer>
          </template>
        </AuChat>
          </AuCol>
        </AuRow>
      </AuCard>
    </Example>

    <Example title="Mensajes" description="Ajenos a la izquierda, propios (own) a la derecha con el color de color (primary por defecto). grouped los pega al anterior; status pinta el reloj, los checks o el error con «Reintentar» (emite retry)." column>
      <AuCard>
        <AuChatMessage name="Luis Gómez" text="¿Alguien sabe por qué falla el build de main?" time="09:12" />
        <AuChatMessage name="Luis Gómez" text="Es en el paso de tests de integración." time="09:12" grouped />
        <AuChatMessage own text="Lo miro" time="09:13" status="sending" />
        <AuChatMessage own text="Es la variable de entorno del staging" time="09:14" status="sent" grouped />
        <AuChatMessage own text="Ya está corregida en el pipeline" time="09:15" status="delivered" grouped edited />
        <AuChatMessage own text="Lanzo otra vez el job" time="09:16" status="read" grouped />
        <AuChatMessage own text="Este no salió" time="09:17" status="error" grouped @retry="sentLog = 'retry ' + now()" />
        <AuChatMessage name="Deploy bot" text="✅ Build #1284 verde en 3 min 12 s" time="09:21" color="success" />
        <AuChatMessage own color="neutral" text="Color neutral para mensajes propios discretos" time="09:22" />
      </AuCard>
      <AuBanner v-if="sentLog" variant="text" density="compact" icon="zap" :text="`Evento: ${sentLog}`" />
    </Example>

    <Example title="Estilo plano" description="variant=&quot;plain&quot;: filas sin burbuja con avatar, nombre y hora arriba, como en herramientas de equipo. Las acciones flotan arriba a la derecha." column>
      <AuCard>
        <AuChatMessage variant="plain" name="Marta Ruiz" text="He actualizado la guía de despliegue con los pasos de rollback." time="11:02" />
        <AuChatMessage variant="plain" name="Marta Ruiz" text="Está en /docs/deploy.md" time="11:02" grouped />
        <AuChatMessage variant="plain" name="Luis Gómez" text="¡Gracias! La reviso hoy." time="11:05" edited>
          <template #reactions><AuChatReactions :items="[{ emoji: '🙏', count: 2 }]" readonly /></template>
          <template #actions><AuIconBtn icon="reply" size="xs" aria-label="Responder" /><AuIconBtn icon="more" size="xs" aria-label="Más" /></template>
        </AuChatMessage>
      </AuCard>
    </Example>

    <Example title="Adjuntos" description="Imagen con vista previa (AuImg) o AuListItem con icono según el tipo, extensión y tamaño (bytes → KB/MB). progress añade un AuProgress de subida, error lo marca y removable añade la X (emite remove).">
      <AuChatAttachment name="captura.png" type="image/png" :src="img" :preview-height="120" />
      <AuChatAttachment name="contrato-2026.pdf" :size="248000" type="application/pdf" href="#" @click.prevent />
      <AuChatAttachment name="backup.zip" :size="73400320" />
      <AuChatAttachment name="video-demo.mp4" :size="18300000" :progress="42" removable />
      <AuChatAttachment name="datos.csv" :size="52000" error removable />
    </Example>

    <Example title="Citas, reacciones y escribiendo" description="AuChatReply cita otro mensaje (closable para quitarla del composer). AuChatReactions emite toggle con el emoji y add con el «+». AuChatTyping con uno, dos o más nombres." column>
      <AuChatReply name="Ana López" text="He subido el PR #91 con el cambio de la paginación del servidor" />
      <AuChatReply name="Luis Gómez" text="¿Alguien sabe por qué falla el build?" color="warning" icon closable />
      <AuChatReactions :items="reactions" addable @toggle="toggleDemo" />
      <AuChatTyping :names="['Ana']" />
      <AuChatTyping :names="['Ana', 'Luis']" />
      <AuChatTyping :names="['Ana', 'Luis', 'Marta', 'Pablo']" show-avatar />
    </Example>

    <Example title="Composer" description="AuTextarea con auto-grow entre botones de icono. Intro emite submit; Mayús+Intro salta de línea. El slot top sirve para la cita o los adjuntos pendientes; allow-empty deja enviar solo con adjuntos." column>
      <AuCard padding="none">
        <AuChatComposer v-model="draft2" allow-empty @submit="sentLog = 'submit: ' + ($event || '(solo adjuntos)')" @attach="sentLog = 'attach'" @emoji="sentLog = 'emoji'">
          <template #top>
            <AuChatAttachment v-for="(f, i) in pending" :key="f.name" v-bind="f" removable @remove="pending.splice(i, 1)" />
          </template>
        </AuChatComposer>
      </AuCard>
      <AuCard padding="none">
        <AuChatComposer model-value="" placeholder="Solo lectura: no tienes permiso para escribir aquí" disabled hide-emoji />
      </AuCard>
      <AuBanner v-if="sentLog" variant="text" density="compact" icon="zap" :text="`Evento: ${sentLog}`" />
    </Example>

    <Example title="Lista de conversaciones" description="AuChatListItem dentro de un AuList: avatar con presencia, último mensaje (own antepone «Tú:»), hora, AuBadge de no leídos, silenciada, fijada y «escribiendo…». Con to/href es un enlace.">
      <AuCard padding="sm" max-width="360">
        <AuList nav>
          <AuChatListItem title="Ana López" subtitle="¿Revisas el PR #91?" time="10:42" :unread="2" status="online" active />
          <AuChatListItem title="Luis Gómez" time="10:30" status="online" typing />
          <AuChatListItem title="#backend" subtitle="Luis: desplegado en staging" time="10:15" :unread="14" muted />
          <AuChatListItem title="Marta Ruiz" subtitle="Perfecto, gracias 🙌" time="Ayer" own status="away" pinned />
          <AuChatListItem title="Ops Guardia" subtitle="Alerta resuelta" time="Lun" density="compact" status="busy" />
        </AuList>
      </AuCard>
    </Example>

    <Example title="Separadores" description="AuDivider con texto para la fecha, «Mensajes nuevos» en color y avisos del sistema sin líneas." column>
      <AuCard>
        <AuChatDivider text="Ayer" />
        <AuChatDivider variant="notice" text="Marta añadió a Luis al grupo" />
        <AuChatDivider variant="new" />
        <AuChatDivider text="Hoy" />
      </AuCard>
    </Example>
  </DocPage>
</template>

