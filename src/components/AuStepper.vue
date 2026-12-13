<script setup lang="ts">
import AuIcon from './AuIcon.vue'

/** Indicador de pasos para asistentes. `modelValue` es el índice del paso actual. */
withDefaults(
  defineProps<{
    steps: { label: string; description?: string; error?: boolean }[]
    vertical?: boolean
    clickable?: boolean
  }>(),
  {},
)
const current = defineModel<number>({ default: 0 })
type StepState = 'error' | 'done' | 'current' | 'todo'
const stateOf = (step: { error?: boolean }, i: number): StepState =>
  step.error ? 'error' : i < current.value ? 'done' : i === current.value ? 'current' : 'todo'
defineSlots<{
  item?(p: { step: { label: string; description?: string; error?: boolean }; index: number; state: StepState }): unknown
  icon?(p: { step: { label: string; description?: string; error?: boolean }; index: number; state: StepState }): unknown
  title?(p: { step: { label: string; description?: string; error?: boolean }; index: number }): unknown
  subtitle?(p: { step: { label: string; description?: string; error?: boolean }; index: number }): unknown
  divider?(p: { index: number }): unknown
}>()
</script>

<template>
  <ol class="au-stepper" :class="{ 'au-stepper--vertical': vertical }">
    <li
      v-for="(step, i) in steps"
      :key="i"
      class="au-stepper__step"
      :data-state="stateOf(step, i)"
      :aria-current="i === current ? 'step' : undefined"
    >
      <button type="button" class="au-stepper__btn" :disabled="!clickable || i > current" @click="current = i">
        <slot name="item" :step="step" :index="i" :state="stateOf(step, i)">
          <span class="au-stepper__dot">
            <slot name="icon" :step="step" :index="i" :state="stateOf(step, i)">
              <AuIcon v-if="step.error" name="close" :size="12" />
              <AuIcon v-else-if="i < current" name="check" :size="12" />
              <template v-else>{{ i + 1 }}</template>
            </slot>
          </span>
          <span class="au-stepper__text">
            <span class="au-stepper__label"><slot name="title" :step="step" :index="i">{{ step.label }}</slot></span>
            <span v-if="step.description || $slots.subtitle" class="au-stepper__desc"><slot name="subtitle" :step="step" :index="i">{{ step.description }}</slot></span>
          </span>
        </slot>
      </button>
      <span v-if="i < steps.length - 1" class="au-stepper__line"><slot name="divider" :index="i" /></span>
    </li>
  </ol>
</template>

<style>
.au-stepper { display: flex; align-items: flex-start; margin: 0; padding: 0; list-style: none; }
.au-stepper__step { display: flex; align-items: center; flex: 1; min-width: 0; }
.au-stepper__step:last-child { flex: none; }
.au-stepper__btn { display: flex; align-items: center; gap: 8px; padding: 4px; border: 0; border-radius: var(--au-radius-md); background: none; text-align: left; cursor: pointer; }
.au-stepper__btn:disabled { cursor: default; }
.au-stepper__btn:not(:disabled):hover .au-stepper__label { text-decoration: underline; }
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

.au-stepper__step[data-state='current'] .au-stepper__dot { border-color: var(--au-accent); background: var(--au-accent); color: var(--au-on-accent); }
.au-stepper__step[data-state='current'] .au-stepper__label { color: var(--au-text); font-weight: var(--au-weight-medium); }
.au-stepper__step[data-state='done'] .au-stepper__dot { border-color: var(--au-accent); color: var(--au-accent); }
.au-stepper__step[data-state='done'] .au-stepper__label { color: var(--au-text); }
.au-stepper__step[data-state='done'] .au-stepper__line { background: var(--au-accent); }
.au-stepper__step[data-state='error'] .au-stepper__dot { border-color: var(--au-error); background: var(--au-error); color: #fff; }
.au-stepper__step[data-state='error'] .au-stepper__label { color: var(--au-error); }

.au-stepper--vertical { flex-direction: column; }
.au-stepper--vertical .au-stepper__step { flex-direction: column; align-items: flex-start; flex: none; }
.au-stepper--vertical .au-stepper__line { width: 1px; height: 20px; min-width: 0; margin: 2px 0 2px 15px; flex: none; }
</style>
