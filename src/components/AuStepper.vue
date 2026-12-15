<script setup lang="ts">
import { computed, useSlots } from 'vue'
import AuIcon from './AuIcon.vue'
import AuButton from './AuButton.vue'
import type { IconName } from './icons'
import { useColor, type AuColor } from './color'
import { collapseHooks } from './transitions'
import { useLocale } from './locale'

/** Un paso. `title`/`subtitle` son alias de `label`/`description`. */
export interface StepperItem {
  label?: string
  title?: string
  description?: string
  subtitle?: string
  error?: boolean
  /** Marca el paso como hecho aunque no se haya pasado. */
  complete?: boolean
  disabled?: boolean
  /** Hecho y se puede volver a él (muestra el lápiz). */
  editable?: boolean
  icon?: IconName
}
type StepState = 'error' | 'done' | 'current' | 'todo'

/**
 * Asistente por pasos. `v-model` es el índice del paso actual.
 *
 * Sin contenido es solo el indicador. Con slots `item.1`, `item.2`… (o `content`) muestra el
 * contenido del paso actual y la fila de acciones Anterior / Siguiente:
 * en horizontal, debajo; con `vertical`, desplegado bajo el paso (como un acordeón).
 *
 * - `clickable`: se puede volver a pasos anteriores; `non-linear`: a cualquiera.
 * - `editable`: los pasos hechos muestran un lápiz y se pueden reabrir.
 * - `alt-labels`: en horizontal, el texto bajo el círculo.
 * - `hide-actions`, `prev-text`, `next-text` y el slot `actions` ({ prev, next, first, last }).
 * - Iconos: `complete-icon`, `error-icon`, `edit-icon`; color del acento con `color`.
 *
 * @example
 * <AuStepper v-model="paso" vertical :items="[{ title: 'Cuenta' }, { title: 'Plan' }, { title: 'Pago' }]">
 *   <template #item.1>Datos de la cuenta…</template>
 *   <template #item.2>Elige un plan…</template>
 *   <template #item.3>Método de pago…</template>
 * </AuStepper>
 */
const props = withDefaults(
  defineProps<{
    steps?: StepperItem[]
    /** Alias de `steps`. */
    items?: StepperItem[]
    vertical?: boolean
    clickable?: boolean
    nonLinear?: boolean
    editable?: boolean
    altLabels?: boolean
    hideActions?: boolean
    prevText?: string
    nextText?: string
    completeIcon?: IconName
    errorIcon?: IconName
    editIcon?: IconName
    color?: AuColor
  }>(),
  { completeIcon: 'check', errorIcon: 'close', editIcon: 'edit' },
)
const current = defineModel<number>({ default: 0 })
const emit = defineEmits<{ 'click:prev': []; 'click:next': [] }>()
const slots = useSlots()
const { t } = useLocale()

const list = computed(() => props.items ?? props.steps ?? [])
const titleOf = (s: StepperItem) => s.title ?? s.label ?? ''
const subOf = (s: StepperItem) => s.subtitle ?? s.description
const stateOf = (step: StepperItem, i: number): StepState =>
  step.error ? 'error' : i === current.value ? 'current' : step.complete || i < current.value ? 'done' : 'todo'
const isEditable = (step: StepperItem, i: number) => stateOf(step, i) === 'done' && (step.editable ?? props.editable)
function canClick(step: StepperItem, i: number) {
  if (step.disabled || i === current.value) return false
  if (props.nonLinear || isEditable(step, i)) return true
  return props.clickable && i < current.value
}
function go(i: number) {
  if (canClick(list.value[i]!, i)) current.value = i
}

const hasContent = computed(() => !!slots.content || list.value.some((_, i) => !!slots[`item.${i + 1}`]))
const first = computed(() => current.value <= 0)
const last = computed(() => current.value >= list.value.length - 1)
function prev() {
  if (first.value) return
  emit('click:prev')
  current.value--
}
function next() {
  if (last.value) return
  emit('click:next')
  current.value++
}
const collapse = collapseHooks('y')
const colorAttrs = useColor(() => props.color, 'primary')
</script>

<template>
  <div
    class="au-stepper-wrap"
    :class="[colorAttrs.class, { 'au-stepper-wrap--vertical': vertical, 'au-stepper-wrap--content': hasContent }]"
    :style="colorAttrs.style"
  >
    <ol class="au-stepper" :class="{ 'au-stepper--vertical': vertical, 'au-stepper--alt': altLabels && !vertical }">
      <li
        v-for="(step, i) in list"
        :key="i"
        class="au-stepper__step"
        :data-state="stateOf(step, i)"
        :data-disabled="step.disabled || undefined"
        :aria-current="i === current ? 'step' : undefined"
      >
        <button type="button" class="au-stepper__btn" :disabled="!canClick(step, i)" @click="go(i)">
          <slot name="item" :step="step" :index="i" :state="stateOf(step, i)">
            <span class="au-stepper__dot">
              <slot name="icon" :step="step" :index="i" :state="stateOf(step, i)">
                <AuIcon v-if="step.error" :name="errorIcon" :size="12" />
                <AuIcon v-else-if="isEditable(step, i)" :name="editIcon" :size="12" />
                <AuIcon v-else-if="stateOf(step, i) === 'done'" :name="completeIcon" :size="12" />
                <AuIcon v-else-if="step.icon" :name="step.icon" :size="12" />
                <template v-else>{{ i + 1 }}</template>
              </slot>
            </span>
            <span class="au-stepper__text">
              <span class="au-stepper__label"><slot name="title" :step="step" :index="i">{{ titleOf(step) }}</slot></span>
              <span v-if="subOf(step) || $slots.subtitle" class="au-stepper__desc"><slot name="subtitle" :step="step" :index="i">{{ subOf(step) }}</slot></span>
            </span>
          </slot>
        </button>

        <!-- vertical con contenido: cuerpo bajo cada paso (la línea es su borde) -->
        <div v-if="vertical && hasContent" class="au-stepper__body" :data-last="i === list.length - 1 || undefined">
          <Transition v-bind="collapse">
            <div v-if="i === current" class="au-stepper__panel">
              <div class="au-stepper__content"><slot :name="`item.${i + 1}`" :step="step" :index="i"><slot name="content" :step="step" :index="i" /></slot></div>
              <div v-if="!hideActions" class="au-stepper__actions">
                <slot name="actions" :prev="prev" :next="next" :first="first" :last="last">
                  <AuButton size="sm" variant="text" :disabled="first" @click="prev">{{ prevText ?? t('stepper.prev') }}</AuButton>
                  <AuButton size="sm" color="primary" :disabled="last" @click="next">{{ nextText ?? t('stepper.next') }}</AuButton>
                </slot>
              </div>
            </div>
          </Transition>
        </div>
        <span v-else-if="i < list.length - 1" class="au-stepper__line"><slot name="divider" :index="i" /></span>
      </li>
    </ol>

    <template v-if="!vertical && hasContent">
      <div class="au-stepper__window">
        <slot :name="`item.${current + 1}`" :step="list[current]" :index="current"><slot name="content" :step="list[current]" :index="current" /></slot>
      </div>
      <div v-if="!hideActions" class="au-stepper__actions au-stepper__actions--bar">
        <slot name="actions" :prev="prev" :next="next" :first="first" :last="last">
          <AuButton size="sm" variant="text" :disabled="first" @click="prev">{{ prevText ?? t('stepper.prev') }}</AuButton>
          <AuButton size="sm" color="primary" :disabled="last" @click="next">{{ nextText ?? t('stepper.next') }}</AuButton>
        </slot>
      </div>
    </template>
  </div>
</template>

<style>
.au-stepper-wrap { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.au-stepper { display: flex; align-items: flex-start; margin: 0; padding: 0; list-style: none; }
.au-stepper__step { display: flex; align-items: center; flex: 1; min-width: 0; }
.au-stepper__step:last-child { flex: none; }
.au-stepper__btn { display: flex; align-items: center; gap: 8px; padding: 4px; border: 0; border-radius: var(--au-radius-md); background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
.au-stepper__btn:disabled { cursor: default; }
.au-stepper__btn:not(:disabled):hover .au-stepper__label { text-decoration: underline; }
.au-stepper__step[data-disabled] { opacity: 0.5; }
.au-stepper__dot {
  display: grid;
  place-items: center;
  flex: none;
  width: 22px;
  height: 22px;
  border: 1px solid var(--au-border-control);
  border-radius: 50%;
  background: var(--au-bg-canvas);
  color: var(--au-text-secondary);
  font-size: var(--au-text-sm);
  font-weight: var(--au-weight-medium);
}
.au-stepper__text { display: flex; flex-direction: column; min-width: 0; }
.au-stepper__label { color: var(--au-text-secondary); white-space: nowrap; }
.au-stepper__desc { font-size: var(--au-text-sm); color: var(--au-text-secondary); }
.au-stepper__line { flex: 1; height: 1px; min-width: 16px; margin: 0 8px; background: var(--au-border-strong); }

.au-stepper__step[data-state='current'] .au-stepper__dot { border-color: var(--au-c); background: var(--au-c); color: var(--au-c-on); }
.au-stepper__step[data-state='current'] .au-stepper__label { color: var(--au-text); font-weight: var(--au-weight-medium); }
.au-stepper__step[data-state='done'] .au-stepper__dot { border-color: var(--au-c); color: var(--au-c-text); }
.au-stepper__step[data-state='done'] .au-stepper__label { color: var(--au-text); }
.au-stepper__step[data-state='done'] .au-stepper__line { background: var(--au-c); }
.au-stepper__step[data-state='error'] .au-stepper__dot { border-color: var(--au-error); background: var(--au-error); color: #fff; }
.au-stepper__step[data-state='error'] .au-stepper__label { color: var(--au-error); }

/* etiquetas bajo el círculo */
.au-stepper--alt .au-stepper__step { position: relative; flex-direction: column; flex: 1; }
.au-stepper--alt .au-stepper__step:last-child { flex: 1; }
.au-stepper--alt .au-stepper__btn { flex-direction: column; text-align: center; z-index: 1; }
.au-stepper--alt .au-stepper__text { align-items: center; }
.au-stepper--alt .au-stepper__line { position: absolute; top: 15px; left: calc(50% + 18px); right: calc(-50% + 18px); margin: 0; }

.au-stepper--vertical { flex-direction: column; }
.au-stepper--vertical .au-stepper__step { flex-direction: column; align-items: flex-start; flex: none; }
.au-stepper--vertical .au-stepper__line { width: 1px; height: 20px; min-width: 0; margin: 2px 0 2px 15px; flex: none; }
.au-stepper--vertical .au-stepper__step { align-items: stretch; }
.au-stepper--vertical .au-stepper__btn { align-self: flex-start; }

/* contenido */
.au-stepper__body { margin: 2px 0 2px 15px; padding-left: 22px; min-height: 16px; border-left: 1px solid var(--au-border-strong); }
.au-stepper__body[data-last] { border-left-color: transparent; min-height: 0; }
.au-stepper__step[data-state='done'] .au-stepper__body { border-left-color: var(--au-c); }
.au-stepper__panel { overflow: hidden; }
.au-stepper__content { padding: 4px 0 12px; }
.au-stepper__window { min-height: 40px; }
.au-stepper__actions { display: flex; gap: 8px; padding-bottom: 8px; }
.au-stepper__actions--bar { justify-content: space-between; padding: 12px 0 0; border-top: 1px solid var(--au-border-strong); }
</style>
