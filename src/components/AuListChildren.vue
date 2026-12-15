<script setup lang="ts">
import AuListItem from './AuListItem.vue'
import AuListGroup from './AuListGroup.vue'
import AuListSubheader from './AuListSubheader.vue'
import AuDivider from './AuDivider.vue'

/** Pinta los nodos generados desde `items` de AuList (recursivo). Uso interno. */
export interface ListNode {
  key: number
  type: 'item' | 'divider' | 'subheader'
  title: string
  value: unknown
  raw: unknown
  props: Record<string, unknown>
  children?: ListNode[]
}
defineProps<{ nodes: ListNode[] }>()
defineSlots<Record<string, (props: any) => any>>()
const itemSlots = ['prepend', 'append', 'title', 'subtitle'] as const
</script>

<template>
  <template v-for="(node, index) in nodes" :key="node.key">
    <slot v-if="node.type === 'divider'" name="divider" :props="node.props"><AuDivider class="au-list__divider" /></slot>
    <slot v-else-if="node.type === 'subheader'" name="subheader" :props="node.props"><AuListSubheader :title="node.title" /></slot>
    <AuListGroup v-else-if="node.children" :value="node.value" v-bind="node.props">
      <template #activator="{ props: activatorProps, isOpen }">
        <slot name="header" :props="{ ...node.props, ...activatorProps }" :is-open="isOpen" :item="node.raw">
          <AuListItem v-bind="{ ...node.props, ...activatorProps }">
            <template v-for="name in itemSlots.filter((n) => $slots[n])" :key="name" #[name]="p"><slot :name="name" v-bind="p" :item="node.raw" /></template>
          </AuListItem>
        </slot>
      </template>
      <AuListChildren :nodes="node.children">
        <template v-for="(_, name) in $slots" #[name]="p"><slot :name="name" v-bind="p ?? {}" /></template>
      </AuListChildren>
    </AuListGroup>
    <slot v-else name="item" :props="{ ...node.props, index }" :item="node.raw">
      <AuListItem v-bind="node.props">
        <template v-for="name in itemSlots.filter((n) => $slots[n])" :key="name" #[name]="p"><slot :name="name" v-bind="p" :item="node.raw" /></template>
      </AuListItem>
    </slot>
  </template>
</template>
