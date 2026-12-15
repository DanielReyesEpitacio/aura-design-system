<script setup lang="ts">
import AuStepper from './AuStepper.vue'

/**
 * AuStepper en vertical: cada paso despliega su contenido (slots `item.1`, `item.2`…)
 * con las acciones Anterior / Siguiente debajo. Acepta las mismas props y slots que AuStepper.
 *
 * @example
 * <AuStepperVertical v-model="paso" :items="[{ title: 'Repositorio' }, { title: 'Build' }, { title: 'Desplegar' }]" editable>
 *   <template #item.1>Elige el repositorio…</template>
 *   <template #item.2>Comando de build…</template>
 *   <template #item.3>Revisa y despliega.</template>
 * </AuStepperVertical>
 */
defineOptions({ inheritAttrs: false })
const model = defineModel<number>({ default: 0 })
</script>

<template>
  <AuStepper v-bind="$attrs" v-model="model" vertical>
    <template v-for="(_, name) in $slots" #[name]="scope"><slot :name="name" v-bind="scope ?? {}" /></template>
  </AuStepper>
</template>
