<script setup lang="ts">
import { useLocale } from './locale'
import { computed } from 'vue'
import AuIcon from './AuIcon.vue'
import { useColorValue } from './color'
import {
  addDays,
  addMonths,
  formatDate,
  isSameDay,
  isSameMonth,
  monthWeeks,
  startOfDay,
  toDate,
  weekdayNames,
  type DateLike,
} from './date'

/**
 * Calendario de eventos con vistas de mes, semana y día. El `v-model` es la fecha
 * de referencia (la que se ve). Los eventos se colocan por hora en semana/día y como
 * etiquetas en el mes; pulsa en uno para recibir `@click:event`.
 */
export interface CalendarEvent {
  /** Texto del evento. */
  title: string
  /** Inicio (`Date` o ISO). */
  start: DateLike
  /** Fin (`Date` o ISO). Por defecto, igual que el inicio. */
  end?: DateLike
  /** Color del evento (color del tema o CSS). */
  color?: string
  /** Todo el día (va en la cabecera en semana/día). */
  allDay?: boolean
  [key: string]: unknown
}

const props = withDefaults(
  defineProps<{
    /** Eventos a mostrar. */
    events?: CalendarEvent[]
    /** Días de la semana visibles (0 = domingo … 6 = sábado), en orden. */
    weekdays?: number[]
    /** Primera hora visible en semana/día. */
    firstHour?: number
    /** Última hora visible (exclusiva). */
    lastHour?: number
    /** Alto de cada hora en px. */
    intervalHeight?: number
    /** Máximo de eventos por día en el mes (el resto, «+n más»). */
    eventsPerDay?: number
    /** Oculta la barra con el título y las flechas. */
    hideHeader?: boolean
    /** Oculta los días del mes anterior y siguiente. */
    hideAdjacentMonths?: boolean
    /** Idioma de los nombres. */
    locale?: string
  }>(),
  {
    events: () => [],
    weekdays: () => [1, 2, 3, 4, 5, 6, 0],
    firstHour: 0,
    lastHour: 24,
    intervalHeight: 48,
    eventsPerDay: 3,
    },
)
const model = defineModel<Date>({ default: () => startOfDay(new Date()) })
// Idioma: la prop `locale` o, si no, el de la app / AuLocaleProvider.
const localeCtx = useLocale()
const lang = computed(() => props.locale ?? localeCtx.current.value)
/** Vista: mes, semana o día (`v-model:view-mode`). */
const mode = defineModel<'month' | 'week' | 'day'>('viewMode', { default: 'month' })
const emit = defineEmits<{
  /** Pulsación sobre un evento. */
  'click:event': [e: MouseEvent, event: CalendarEvent]
  /** Pulsación sobre un día (mes) o una franja (semana/día). */
  'click:date': [e: MouseEvent, date: Date]
}>()

const toCss = useColorValue()
const focus = computed(() => toDate(model.value) ?? startOfDay(new Date()))
const today = startOfDay(new Date())
const firstDow = computed(() => props.weekdays[0] ?? 1)

interface Placed { event: CalendarEvent; start: Date; end: Date }
const placed = computed<Placed[]>(() =>
  props.events
    .map((event) => {
      const start = new Date(event.start)
      const end = event.end ? new Date(event.end) : new Date(start)
      return { event, start, end }
    })
    .filter((p) => !Number.isNaN(p.start.getTime()))
    .sort((a, b) => a.start.getTime() - b.start.getTime()),
)
const eventsOn = (day: Date) => placed.value.filter((p) => startOfDay(p.start) <= day && startOfDay(p.end) >= day)

/* --- mes --- */
const weeks = computed(() => monthWeeks(focus.value, firstDow.value).map((w) => w.filter((d) => props.weekdays.includes(d.getDay()))))
const weekdayLabels = computed(() => {
  const names = weekdayNames(lang.value, 0, 'short')
  return props.weekdays.map((d) => names[d]!)
})

/* --- semana / día --- */
const days = computed(() => {
  if (mode.value === 'day') return [focus.value]
  const offset = (focus.value.getDay() - firstDow.value + 7) % 7
  const first = addDays(focus.value, -offset)
  return Array.from({ length: 7 }, (_, i) => addDays(first, i)).filter((d) => props.weekdays.includes(d.getDay()))
})
const hours = computed(() => Array.from({ length: props.lastHour - props.firstHour }, (_, i) => props.firstHour + i))
function timedStyle(p: Placed, day: Date) {
  const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), props.firstHour)
  const from = Math.max(p.start.getTime(), dayStart.getTime())
  const to = Math.min(p.end.getTime() || p.start.getTime() + 1800000, dayStart.getTime() + (props.lastHour - props.firstHour) * 3600000)
  const top = ((from - dayStart.getTime()) / 3600000) * props.intervalHeight
  const height = Math.max(18, ((to - from) / 3600000) * props.intervalHeight - 2)
  return { top: `${top}px`, height: `${height}px` }
}
const timedOn = (day: Date) => eventsOn(day).filter((p) => !p.event.allDay)
const allDayOn = (day: Date) => eventsOn(day).filter((p) => p.event.allDay)

const color = (c?: string) => toCss(c)
const time = (d: Date) => formatDate(d, lang.value, { hour: '2-digit', minute: '2-digit' })

const title = computed(() => {
  if (mode.value === 'month') return formatDate(focus.value, lang.value, { month: 'long', year: 'numeric' })
  if (mode.value === 'day') return formatDate(focus.value, lang.value, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const first = days.value[0]!
  const last = days.value[days.value.length - 1]!
  return `${formatDate(first, lang.value, { day: 'numeric', month: 'short' })} – ${formatDate(last, lang.value, { day: 'numeric', month: 'short', year: 'numeric' })}`
})
/** Pulsación en la rejilla horaria: emite la fecha redondeada a 15 minutos. */
function onSlotClick(e: MouseEvent, d: Date) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
  const h = props.firstHour + (e.clientY - rect.top) / props.intervalHeight
  emit('click:date', e, new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), Math.floor((h % 1) * 4) * 15))
}
function move(dir: 1 | -1) {
  model.value = mode.value === 'month' ? addMonths(focus.value, dir) : addDays(focus.value, dir * (mode.value === 'week' ? 7 : 1))
}

defineExpose({
  /** Avanza un mes / semana / día. */
  next: () => move(1),
  /** Retrocede un mes / semana / día. */
  prev: () => move(-1),
  /** Vuelve a hoy. */
  today: () => (model.value = startOfDay(new Date())),
})
</script>

<template>
  <div class="au-calendar" :class="`au-calendar--${mode}`">
    <header v-if="!hideHeader" class="au-calendar__header">
      <slot name="header" :title="title" :next="() => move(1)" :prev="() => move(-1)">
        <button type="button" class="au-calendar__today" @click="model = startOfDay(new Date())">Hoy</button>
        <button type="button" class="au-calendar__arrow" aria-label="Anterior" @click="move(-1)"><AuIcon name="chevron-left" /></button>
        <button type="button" class="au-calendar__arrow" aria-label="Siguiente" @click="move(1)"><AuIcon name="chevron-right" /></button>
        <h3 class="au-calendar__title">{{ title }}</h3>
      </slot>
    </header>

    <!-- Mes -->
    <div v-if="mode === 'month'" class="au-calendar__month" :style="{ '--_cols': weekdays.length }">
      <div v-for="w in weekdayLabels" :key="w" class="au-calendar__weekday">{{ w }}</div>
      <template v-for="week in weeks" :key="week[0]?.getTime()">
        <div
          v-for="d in week"
          :key="d.getTime()"
          class="au-calendar__day"
          :class="{ 'au-calendar__day--adjacent': !isSameMonth(d, focus), 'au-calendar__day--today': isSameDay(d, today) }"
          @click="emit('click:date', $event, d)"
        >
          <template v-if="isSameMonth(d, focus) || !hideAdjacentMonths">
            <slot name="day" :date="d" :events="eventsOn(d).map((p) => p.event)">
              <span class="au-calendar__day-number">{{ d.getDate() }}</span>
              <button
                v-for="p in eventsOn(d).slice(0, eventsPerDay)"
                :key="`${p.event.title}-${p.start.getTime()}`"
                type="button"
                class="au-calendar__event"
                :style="{ '--_ev': color(p.event.color) }"
                @click.stop="emit('click:event', $event, p.event)"
              >
                <slot name="event" :event="p.event" :day="d">
                  <span v-if="!p.event.allDay" class="au-calendar__event-time">{{ time(p.start) }}</span>{{ p.event.title }}
                </slot>
              </button>
              <span v-if="eventsOn(d).length > eventsPerDay" class="au-calendar__more">+{{ eventsOn(d).length - eventsPerDay }} más</span>
            </slot>
          </template>
        </div>
      </template>
    </div>

    <!-- Semana / día -->
    <div v-else class="au-calendar__grid" :style="{ '--_cols': days.length, '--_hour': `${intervalHeight}px` }">
      <div class="au-calendar__grid-head">
        <span />
        <div v-for="d in days" :key="d.getTime()" class="au-calendar__col-head" :class="{ 'au-calendar__col-head--today': isSameDay(d, today) }">
          <span class="au-calendar__col-weekday">{{ formatDate(d, lang, { weekday: 'short' }) }}</span>
          <span class="au-calendar__col-date">{{ d.getDate() }}</span>
          <button
            v-for="p in allDayOn(d)"
            :key="p.event.title"
            type="button"
            class="au-calendar__event"
            :style="{ '--_ev': color(p.event.color) }"
            @click="emit('click:event', $event, p.event)"
          >
            <slot name="event" :event="p.event" :day="d">{{ p.event.title }}</slot>
          </button>
        </div>
      </div>
      <div class="au-calendar__grid-body">
        <div class="au-calendar__hours">
          <span v-for="h in hours" :key="h" class="au-calendar__hour">{{ String(h).padStart(2, '0') }}:00</span>
        </div>
        <div
          v-for="d in days"
          :key="d.getTime()"
          class="au-calendar__column"
          @click="onSlotClick($event, d)"
        >
          <div v-for="h in hours" :key="h" class="au-calendar__slot" />
          <button
            v-for="p in timedOn(d)"
            :key="`${p.event.title}-${p.start.getTime()}`"
            type="button"
            class="au-calendar__event au-calendar__event--timed"
            :style="{ ...timedStyle(p, d), '--_ev': color(p.event.color) }"
            @click.stop="emit('click:event', $event, p.event)"
          >
            <slot name="event" :event="p.event" :day="d">
              <strong>{{ p.event.title }}</strong>
              <span class="au-calendar__event-time">{{ time(p.start) }} – {{ time(p.end) }}</span>
            </slot>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.au-calendar { display: flex; flex-direction: column; min-width: 0; border: 1px solid var(--au-border-strong); border-radius: var(--au-radius-lg); background: var(--au-bg-canvas); overflow: hidden; }
.au-calendar__header { display: flex; align-items: center; gap: 4px; padding: 8px 12px; border-bottom: 1px solid var(--au-border-strong); }
.au-calendar__title { margin: 0 0 0 8px; font-size: var(--au-text-lg); font-weight: var(--au-weight-semibold); text-transform: capitalize; }
.au-calendar__today { height: 28px; padding: 0 10px; border: 1px solid var(--au-border-control); border-radius: var(--au-radius-md); background: var(--au-bg-input); cursor: pointer; }
.au-calendar__today:hover { border-color: var(--au-border-control-hover); }
.au-calendar__arrow { display: grid; place-items: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: var(--au-radius-md); background: none; color: var(--au-icon); cursor: pointer; }
.au-calendar__arrow:hover { background: var(--au-bg-hover); }

.au-calendar__month { display: grid; grid-template-columns: repeat(var(--_cols), minmax(0, 1fr)); }
.au-calendar__weekday { padding: 6px 8px; border-bottom: 1px solid var(--au-border-strong); color: var(--au-text-secondary); font-size: var(--au-text-xs); text-transform: uppercase; }
.au-calendar__day { display: flex; flex-direction: column; gap: 2px; min-height: 96px; padding: 4px; border-right: 1px solid var(--au-border); border-bottom: 1px solid var(--au-border); cursor: pointer; }
.au-calendar__day:nth-child(7n + 7) { border-right: 0; }
.au-calendar__day:hover { background: var(--au-bg-panel); }
.au-calendar__day--adjacent { background: var(--au-bg-panel); color: var(--au-text-disabled); }
.au-calendar__day-number { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; font-size: var(--au-text-sm); font-variant-numeric: tabular-nums; }
.au-calendar__day--today .au-calendar__day-number { background: var(--au-accent); color: var(--au-on-accent); font-weight: var(--au-weight-semibold); }
.au-calendar__event {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 100%;
  min-width: 0;
  padding: 1px 6px;
  border: 0;
  border-left: 3px solid var(--_ev, var(--au-accent));
  border-radius: var(--au-radius-sm);
  background: color-mix(in srgb, var(--_ev, var(--au-accent)) 14%, transparent);
  color: var(--au-text);
  font-size: var(--au-text-xs);
  text-align: left;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}
.au-calendar__event:hover { background: color-mix(in srgb, var(--_ev, var(--au-accent)) 24%, transparent); }
.au-calendar__event-time { color: var(--au-text-secondary); font-variant-numeric: tabular-nums; }
.au-calendar__more { padding: 0 6px; color: var(--au-text-secondary); font-size: var(--au-text-xs); }

.au-calendar__grid { display: flex; flex-direction: column; max-height: 640px; }
.au-calendar__grid-head { display: grid; grid-template-columns: 56px repeat(var(--_cols), minmax(0, 1fr)); border-bottom: 1px solid var(--au-border-strong); }
.au-calendar__col-head { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 6px 4px; border-left: 1px solid var(--au-border); }
.au-calendar__col-weekday { color: var(--au-text-secondary); font-size: var(--au-text-xs); text-transform: uppercase; }
.au-calendar__col-date { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; font-size: var(--au-text-lg); }
.au-calendar__col-head--today .au-calendar__col-date { background: var(--au-accent); color: var(--au-on-accent); }
.au-calendar__grid-body { display: grid; grid-template-columns: 56px repeat(var(--_cols), minmax(0, 1fr)); overflow: auto; }
.au-calendar__hours { display: flex; flex-direction: column; }
.au-calendar__hour { height: var(--_hour); padding: 0 8px; color: var(--au-text-secondary); font-size: var(--au-text-xs); text-align: right; transform: translateY(-7px); }
.au-calendar__hour:first-child { transform: none; }
.au-calendar__column { position: relative; border-left: 1px solid var(--au-border); }
.au-calendar__slot { height: var(--_hour); border-bottom: 1px solid var(--au-border); }
.au-calendar__event--timed { position: absolute; left: 2px; right: 4px; flex-direction: column; align-items: flex-start; padding: 2px 6px; white-space: normal; }
</style>
