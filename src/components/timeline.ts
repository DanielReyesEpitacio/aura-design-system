import type { ComputedRef, InjectionKey } from 'vue'

/** Lo que `AuTimeline` comparte con sus `AuTimelineItem`. */
export interface TimelineContext {
  direction: ComputedRef<'vertical' | 'horizontal'>
  side: ComputedRef<'start' | 'end' | undefined>
  density: ComputedRef<'default' | 'compact'>
  dotColor: ComputedRef<string | undefined>
  fillDot: ComputedRef<boolean>
  lineInset: ComputedRef<number | string | undefined>
  size: ComputedRef<'sm' | 'md' | 'lg'>
}
export const AuTimelineKey: InjectionKey<TimelineContext> = Symbol.for('aura:timeline')
