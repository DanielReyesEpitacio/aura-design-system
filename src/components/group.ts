/**
 * Selección en grupo compartida por AuItemGroup, AuTagGroup, AuSlideGroup, AuWindow,
 * AuCarousel, AuButtonGroup y AuBottomNavigation.
 *
 * El contenedor llama a `createGroup()` y cada hijo a `useGroupItem()`. El `v-model` del
 * contenedor guarda el `value` de los hijos elegidos (o su índice si no tienen `value`):
 * un valor suelto, o un array con `multiple`.
 *
 * @example
 * ```ts
 * // En el contenedor
 * const model = defineModel()
 * const group = createGroup(props, model, MiGrupoKey)
 *
 * // En cada hijo
 * const item = useGroupItem(MiGrupoKey, { value: () => props.value, disabled: () => props.disabled })
 * item?.isSelected.value // ¿está elegido?
 * item?.toggle()         // lo elige o lo suelta
 * ```
 */
import {
  computed,
  getCurrentInstance,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  shallowRef,
  toValue,
  type ComputedRef,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'

/** Props comunes a todos los contenedores con selección. */
export interface GroupProps {
  /** Permite elegir varios; el `v-model` pasa a ser un array. */
  multiple?: boolean
  /**
   * Siempre debe haber al menos uno elegido. Con `'force'` además se elige el primero
   * disponible al montar si el `v-model` llega vacío.
   */
  mandatory?: boolean | 'force'
  /** Máximo de elementos elegidos a la vez (con `multiple`). */
  max?: number
  /** Clase que se añade a los hijos elegidos. */
  selectedClass?: string
  /** Deshabilita todo el grupo. */
  disabled?: boolean
}

export interface GroupItem {
  id: number
  /** Valor del hijo: su `value` o, si no tiene, su posición. */
  value: ComputedRef<unknown>
  disabled: ComputedRef<boolean>
  el: Ref<HTMLElement | undefined>
}

export interface GroupContext {
  /** Hijos registrados, en orden de aparición en el DOM. */
  items: ComputedRef<GroupItem[]>
  /** Valores elegidos, siempre como array. */
  selected: ComputedRef<unknown[]>
  isSelected: (id: number) => boolean
  /** Alterna un hijo; con `force` lo deja elegido (`true`) o sin elegir (`false`). */
  toggle: (id: number, force?: boolean) => void
  /** Elige por valor. */
  select: (value: unknown) => void
  /** Elige el siguiente / anterior hijo habilitado (vuelve al principio con `wrap`). */
  next: (wrap?: boolean) => void
  prev: (wrap?: boolean) => void
  /** Posición del primer elegido (−1 si no hay). */
  selectedIndex: ComputedRef<number>
  selectedClass: ComputedRef<string | undefined>
  disabled: ComputedRef<boolean>
  register: (item: Omit<GroupItem, 'id' | 'value'> & { value: MaybeRefOrGetter<unknown> }) => GroupItem
  unregister: (id: number) => void
}

let uid = 0

const asArray = (v: unknown): unknown[] => (v == null ? [] : Array.isArray(v) ? v : [v])

/**
 * Crea un grupo y lo comparte con sus hijos por `key`.
 * @param props Props del contenedor (ver {@link GroupProps}).
 * @param model `v-model` del contenedor.
 * @param key Clave de inyección propia de cada tipo de grupo.
 */
export function createGroup(props: GroupProps, model: Ref<unknown>, key: InjectionKey<GroupContext>): GroupContext {
  const registered = shallowRef<{ id: number; raw: MaybeRefOrGetter<unknown>; disabled: ComputedRef<boolean>; el: Ref<HTMLElement | undefined> }[]>([])

  /** Ordena por posición en el DOM cuando los elementos ya están montados. */
  const ordered = computed(() => {
    const list = [...registered.value]
    if (list.every((i) => i.el.value)) {
      list.sort((a, b) => (a.el.value!.compareDocumentPosition(b.el.value!) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1))
    }
    return list
  })

  const items = computed<GroupItem[]>(() =>
    ordered.value.map((i, index) => ({
      id: i.id,
      value: computed(() => toValue(i.raw) ?? index),
      disabled: i.disabled,
      el: i.el,
    })),
  )

  const selected = computed(() => asArray(model.value))
  const valueOf = (id: number) => items.value.find((i) => i.id === id)?.value.value
  const isSelected = (id: number) => {
    const v = valueOf(id)
    return v !== undefined && selected.value.some((s) => s === v)
  }

  function write(values: unknown[]) {
    model.value = props.multiple ? values : values[0] ?? null
  }

  function toggle(id: number, force?: boolean) {
    const item = items.value.find((i) => i.id === id)
    if (!item || item.disabled.value || props.disabled) return
    const value = item.value.value
    const on = isSelected(id)
    const target = force ?? !on
    if (target === on) return

    if (props.multiple) {
      if (target) {
        if (props.max != null && selected.value.length >= props.max) return
        write([...selected.value, value])
      } else {
        if (props.mandatory && selected.value.length <= 1) return
        write(selected.value.filter((s) => s !== value))
      }
    } else if (target) {
      write([value])
    } else if (!props.mandatory) {
      write([])
    }
  }

  function select(value: unknown) {
    const item = items.value.find((i) => i.value.value === value)
    if (item) toggle(item.id, true)
  }

  const selectedIndex = computed(() => items.value.findIndex((i) => isSelected(i.id)))

  function step(dir: 1 | -1, wrap = true) {
    const list = items.value
    if (!list.length) return
    let index = selectedIndex.value
    for (let n = 0; n < list.length; n++) {
      index += dir
      if (index >= list.length) {
        if (!wrap) return
        index = 0
      } else if (index < 0) {
        if (!wrap) return
        index = list.length - 1
      }
      if (!list[index]!.disabled.value) return toggle(list[index]!.id, true)
    }
  }

  const ctx: GroupContext = {
    items,
    selected,
    isSelected,
    toggle,
    select,
    next: (wrap) => step(1, wrap),
    prev: (wrap) => step(-1, wrap),
    selectedIndex,
    selectedClass: computed(() => props.selectedClass),
    disabled: computed(() => !!props.disabled),
    register(item) {
      const id = ++uid
      registered.value = [...registered.value, { id, raw: item.value, disabled: item.disabled, el: item.el }]
      return items.value.find((i) => i.id === id)!
    },
    unregister(id) {
      registered.value = registered.value.filter((i) => i.id !== id)
    },
  }

  if (getCurrentInstance()) {
    onMounted(() => {
      if (props.mandatory === 'force' && !selected.value.length) {
        const first = items.value.find((i) => !i.disabled.value)
        if (first) toggle(first.id, true)
      }
    })
  }

  provide(key, ctx)
  return ctx
}

export interface UseGroupItemOptions {
  /** Valor del hijo en el `v-model` del grupo. Si es `undefined` se usa su posición. */
  value?: MaybeRefOrGetter<unknown>
  disabled?: MaybeRefOrGetter<boolean | undefined>
  /** Elemento raíz, para ordenar los hijos por su posición en el DOM. */
  el?: Ref<HTMLElement | undefined>
}

export interface GroupItemApi {
  id: number
  group: GroupContext
  value: ComputedRef<unknown>
  isSelected: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  selectedClass: ComputedRef<string | undefined>
  /** Alterna la selección de este hijo. */
  toggle: () => void
  /** Lo elige (`true`) o lo suelta (`false`). */
  select: (value: boolean) => void
}

/**
 * Registra el componente actual como hijo del grupo `key`.
 * Devuelve `undefined` si no está dentro de ese grupo (el hijo funciona suelto).
 */
export function useGroupItem(key: InjectionKey<GroupContext>, options: UseGroupItemOptions = {}): GroupItemApi | undefined {
  const group = inject(key, null)
  if (!group) return undefined
  const el = options.el ?? shallowRef<HTMLElement>()
  const disabled = computed(() => !!toValue(options.disabled) || group.disabled.value)
  const item = group.register({ value: () => toValue(options.value), disabled, el })
  onBeforeUnmount(() => group.unregister(item.id))
  const live = computed(() => group.items.value.find((i) => i.id === item.id))
  return {
    id: item.id,
    group,
    value: computed(() => live.value?.value.value),
    isSelected: computed(() => group.isSelected(item.id)),
    disabled,
    selectedClass: group.selectedClass,
    toggle: () => group.toggle(item.id),
    select: (v) => group.toggle(item.id, v),
  }
}
