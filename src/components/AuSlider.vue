<script setup lang="ts">
import { computed, useSlots } from 'vue'
import { SliderRoot, SliderTrack, SliderRange, SliderThumb } from '@vuetify/v0'
import AuMessages from './AuMessages.vue'
import { useValidation, validationDefaults, type ValidationProps } from './validation'

/** Slider de uno o dos valores (pasa un array para rango). */
export interface SliderProps extends ValidationProps {
  min?: number
  max?: number
  step?: number
  showValue?: boolean
  format?: (v: number) => string
  marks?: number[]
}
const props = withDefaults(defineProps<SliderProps>(), { ...validationDefaults, min: 0, max: 100, step: 1 })
const model = defineModel<number | number[]>({ default: 0 })
const slots = useSlots()

const v = useValidation(props, model, { emptyValue: () => (Array.isArray(model.value) ? model.value.map(() => props.min) : props.min) })
defineExpose(v.expose)

const values = computed(() => (Array.isArray(model.value) ? model.value : [model.value]))
const fmt = (v: number) => (props.format ? props.format(v) : String(v))
const pct = (v: number) => ((v - props.min) / (props.max - props.min)) * 100
</script>

<template>
  <div
    class="au-slider"
    :class="{ 'au-slider--error': v.hasError.value }"
    :data-disabled="v.isDisabled.value || undefined"
    @focusin="v.focusHandlers.onFocusin"
    @focusout="v.focusHandlers.onFocusout"
  >
    <div v-if="label || showValue || $slots.label" class="au-slider__head">
      <span><slot name="label" :label="label">{{ label }}</slot></span>
      <span v-if="showValue" class="au-slider__value"><slot name="value" :values="values">{{ values.map(fmt).join(' – ') }}</slot></span>
    </div>
    <div class="au-slider__row">
    <slot name="prepend" />
    <SliderRoot v-model="model" class="au-slider__root" :min="min" :max="max" :step="step" :disabled="v.isDisabled.value || v.isReadonly.value" :label="label">
      <SliderTrack class="au-slider__track">
        <SliderRange class="au-slider__range" />
        <template v-for="m in marks" :key="m">
          <span class="au-slider__mark" :style="{ left: `${pct(m)}%` }" />
          <span v-if="$slots['tick-label']" class="au-slider__tick-label" :style="{ left: `${pct(m)}%` }"><slot name="tick-label" :tick="m" /></span>
        </template>
      </SliderTrack>
      <SliderThumb v-for="(v, i) in values" :key="i" class="au-slider__thumb">
        <span v-if="$slots['thumb-label']" class="au-slider__thumb-label"><slot name="thumb-label" :value="v" :index="i" /></span>
      </SliderThumb>
    </SliderRoot>
    <slot name="append" />
    </div>
  <template v-if="v.showDetails(!!slots.details)">
    <AuMessages v-if="v.messages.value.type === 'error'" type="error" :messages="v.messages.value.list" />
    <slot v-else name="details" :messages="v.messages.value.list"><AuMessages type="hint" :messages="v.messages.value.list" /></slot>
  </template>
  </div>
</template>

<style>
.au-slider { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.au-slider__head { display: flex; justify-content: space-between; }
.au-slider__value { color: var(--au-text-secondary); font-variant-numeric: tabular-nums; }
.au-slider__root { position: relative; display: flex; align-items: center; height: 18px; touch-action: none; }
.au-slider__track {
  position: relative;
  flex: 1;
  height: 4px;
  border-radius: var(--au-radius-full);
  background: var(--au-border-control);
  cursor: pointer;
}
.au-slider__range { position: absolute; height: 100%; border-radius: inherit; background: var(--au-accent); }
.au-slider__mark {
  position: absolute;
  top: 50%;
  width: 2px;
  height: 8px;
  transform: translate(-50%, -50%);
  border-radius: 1px;
  background: var(--au-border-control-hover);
}
.au-slider__thumb {
  position: absolute;
  width: 14px;
  height: 14px;
  transform: translateX(-50%);
  border: 2px solid var(--au-accent);
  border-radius: 50%;
  background: var(--au-bg-canvas);
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.2);
  cursor: grab;
  transition: box-shadow var(--au-duration) var(--au-ease);
}
.au-slider__thumb:hover { box-shadow: 0 0 0 4px color-mix(in srgb, var(--au-accent) 18%, transparent); }
.au-slider__thumb:focus-visible { outline: none; box-shadow: 0 0 0 4px color-mix(in srgb, var(--au-focus) 35%, transparent); }
.au-slider__thumb[data-state='dragging'] { cursor: grabbing; }
.au-slider[data-disabled] { color: var(--au-text-disabled); }
.au-slider[data-disabled] .au-slider__range { background: var(--au-text-disabled); }
.au-slider[data-disabled] .au-slider__thumb { border-color: var(--au-text-disabled); cursor: default; }
.au-slider__row { display: flex; align-items: center; gap: 10px; }
.au-slider__row > .au-slider__root { flex: 1; }
.au-slider__thumb-label { position: absolute; bottom: calc(100% + 6px); left: 50%; transform: translateX(-50%); padding: 1px 6px; border-radius: var(--au-radius-sm); background: var(--au-text); color: var(--au-bg-canvas); font-size: var(--au-text-xs); white-space: nowrap; pointer-events: none; }
.au-slider__tick-label { position: absolute; top: 12px; transform: translateX(-50%); font-size: var(--au-text-xs); color: var(--au-text-secondary); white-space: nowrap; }
.au-slider--error .au-slider__head { color: var(--au-error); }
.au-slider--error .au-slider__thumb { border-color: var(--au-error); }
</style>
