/**
 * Validación de formularios con la misma API y comportamiento que Vuetify 3
 * (`useValidation` + `createForm`), para que cualquier campo de Aura acepte
 * `rules`, `validate-on`, `error-messages`… y se registre en `<AuForm>`.
 */
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  shallowRef,
  useId,
  watch,
  type ComputedRef,
  type InjectionKey,
  type Ref,
} from 'vue'

/* ------------------------------------------------------------------ tipos */

export type ValidationResult = string | boolean
/** Igual que en Vuetify: función (síncrona o async) que devuelve `true` o un mensaje; también vale un valor fijo. */
export type ValidationRule =
  | ValidationResult
  | PromiseLike<ValidationResult>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | ((value: any) => ValidationResult | PromiseLike<ValidationResult>)

type ValidateOnValue = 'blur' | 'input' | 'submit' | 'invalid-input'
type ValidateOnModifier = 'lazy' | 'eager'
export type ValidateOn =
  | ValidateOnValue
  | ValidateOnModifier
  | `${ValidateOnValue} ${ValidateOnModifier}`
  | `${ValidateOnModifier} ${ValidateOnValue}`

/** Props de validación (VInput / useValidation de Vuetify). */
export interface ValidationProps {
  /** Deshabilita el campo. Sin valor, hereda de `<AuForm disabled>`. */
  disabled?: boolean
  /** Sólo lectura. Sin valor, hereda de `<AuForm readonly>`. */
  readonly?: boolean
  /** Fuerza el estado de error. */
  error?: boolean
  /** Mensajes de error externos (p. ej. del servidor); se suman a los de las reglas. */
  errorMessages?: string | readonly string[] | null
  /** Máximo de mensajes de error a mostrar. Por defecto 1. */
  maxErrors?: number | string
  /** Nombre del campo; también es su id en `AuForm.validate().errors`. */
  name?: string
  label?: string
  /** Reglas: `(v) => true | 'mensaje'`, también async. */
  rules?: readonly ValidationRule[]
  /** Cuándo validar: `input` (defecto), `blur`, `submit`, `invalid-input`, con `lazy` / `eager`. */
  validateOn?: ValidateOn
  /** Valor a validar si no es el del v-model. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  validationValue?: any
  /** Texto de ayuda; se ve al enfocar salvo con `persistent-hint`. */
  hint?: string
  persistentHint?: boolean
  /** Mensajes informativos (se ven si no hay error ni hint). */
  messages?: string | readonly string[]
  /** Oculta la zona de mensajes; `'auto'` sólo la muestra cuando hay algo que decir. */
  hideDetails?: boolean | 'auto'
}

/** Defaults que mantienen `disabled`/`readonly` en `undefined` para poder heredarlos del formulario. */
export const validationDefaults = {
  disabled: undefined,
  readonly: undefined,
  error: false,
  maxErrors: 1,
  validationValue: undefined,
  persistentHint: false,
  hideDetails: false,
} as const

/* ------------------------------------------------------------- formulario */

export interface FormField {
  id: string
  validate: () => Promise<string[]>
  reset: () => Promise<void>
  resetValidation: () => void
  isValid: ComputedRef<boolean | null>
  errorMessages: ComputedRef<string[]>
}

export interface FieldValidationResult {
  id: string
  errorMessages: string[]
}

export interface FormValidationResult {
  valid: boolean
  errors: FieldValidationResult[]
}

/** Evento `submit` de AuForm: además es una promesa con el resultado de la validación (como en Vuetify). */
export interface SubmitEventPromise extends SubmitEvent, Promise<FormValidationResult> {}

export interface FormContext {
  register: (field: FormField) => void
  unregister: (id: string) => void
  isDisabled: ComputedRef<boolean>
  isReadonly: ComputedRef<boolean>
  validateOn: ComputedRef<ValidateOn | undefined>
}

export const AuFormKey: InjectionKey<FormContext> = Symbol.for('aura:form')

export interface FormProps {
  disabled?: boolean
  readonly?: boolean
  /** Para en el primer campo con error. */
  fastFail?: boolean
  /** Valor por defecto de `validate-on` para todos los campos. */
  validateOn?: ValidateOn
}

/** Lógica de `<AuForm>` (createForm de Vuetify). */
export function createForm(props: FormProps, model: Ref<boolean | null>) {
  const items = shallowRef<FormField[]>([])
  const errors = ref<FieldValidationResult[]>([])
  const isValidating = shallowRef(false)

  const isDisabled = computed(() => !!props.disabled)
  const isReadonly = computed(() => !!props.readonly)

  const isValid = computed<boolean | null>(() => {
    if (items.value.some((i) => i.isValid.value === false)) return false
    if (items.value.every((i) => i.isValid.value === true)) return true
    return null
  })
  watch(isValid, (v) => (model.value = v), { immediate: true })

  async function validate(): Promise<FormValidationResult> {
    const results: FieldValidationResult[] = []
    let valid = true
    isValidating.value = true
    for (const item of items.value) {
      const itemErrors = await item.validate()
      if (itemErrors.length > 0) {
        valid = false
        results.push({ id: item.id, errorMessages: itemErrors })
      }
      if (!valid && props.fastFail) break
    }
    errors.value = results
    isValidating.value = false
    return { valid, errors: results }
  }

  function reset() {
    items.value.forEach((i) => i.reset())
  }
  function resetValidation() {
    items.value.forEach((i) => i.resetValidation())
  }

  provide(AuFormKey, {
    register: (field) => {
      if (items.value.some((i) => i.id === field.id)) console.warn(`[Aura] Campo duplicado en AuForm: "${field.id}"`)
      items.value = [...items.value, field]
    },
    unregister: (id) => {
      items.value = items.value.filter((i) => i.id !== id)
    },
    isDisabled,
    isReadonly,
    validateOn: computed(() => props.validateOn),
  })

  return { errors, isDisabled, isReadonly, isValidating, isValid, items, validate, reset, resetValidation }
}

/* ------------------------------------------------------------------ campo */

const wrap = (v: string | readonly string[] | null | undefined): string[] =>
  v == null ? [] : Array.isArray(v) ? [...v] : [v as string]

export interface UseValidationOptions {
  /** Valor al que vuelve el campo con `reset()` (Vuetify usa `null`). */
  emptyValue?: () => unknown
}

/**
 * Validación de un campo (useValidation + mensajes de VInput).
 * Devuelve el estado, los manejadores de foco para el elemento raíz y lo que hay que exponer con `defineExpose`.
 */
export function useValidation(props: ValidationProps, model: Ref<unknown>, options: UseValidationOptions = {}) {
  const form = inject(AuFormKey, null)
  const autoId = useId()
  const uid = computed(() => props.name ?? autoId)

  const internalErrorMessages = ref<string[]>([])
  const isPristine = shallowRef(true)
  const isValidating = shallowRef(false)
  const isFocused = shallowRef(false)
  let run = 0

  const isDisabled = computed(() => !!(props.disabled ?? form?.isDisabled.value))
  const isReadonly = computed(() => !!(props.readonly ?? form?.isReadonly.value))

  const validationModel = computed(() => (props.validationValue === undefined ? model.value : props.validationValue))

  const validateOn = computed(() => {
    let value: string = (props.validateOn ?? form?.validateOn.value) || 'input'
    if (value === 'lazy') value = 'input lazy'
    if (value === 'eager') value = 'input eager'
    const set = new Set(value.split(' '))
    return {
      input: set.has('input'),
      blur: set.has('blur') || set.has('input') || set.has('invalid-input'),
      invalidInput: set.has('invalid-input'),
      lazy: set.has('lazy'),
      eager: set.has('eager'),
    }
  })

  const errorMessages = computed(() => {
    const external = wrap(props.errorMessages)
    return external.length
      ? external.concat(internalErrorMessages.value).slice(0, Math.max(0, Number(props.maxErrors ?? 1)))
      : internalErrorMessages.value
  })

  const isValid = computed<boolean | null>(() => {
    if (props.error || wrap(props.errorMessages).length) return false
    if (!props.rules?.length) return true
    if (isPristine.value) return internalErrorMessages.value.length || validateOn.value.lazy ? null : true
    return !internalErrorMessages.value.length
  })

  async function validate(silent = false): Promise<string[]> {
    const id = ++run
    const results: string[] = []
    isValidating.value = true
    for (const rule of props.rules ?? []) {
      if (results.length >= Number(props.maxErrors ?? 1)) break
      const handler = typeof rule === 'function' ? rule : () => rule
      const result = await handler(validationModel.value)
      if (result === true) continue
      if (result !== false && typeof result !== 'string') {
        console.warn(`[Aura] ${result} no es un resultado de regla válido: debe ser true, false o un string.`)
        continue
      }
      results.push(result || '')
    }
    if (id !== run) return results // la superó otra validación o un reset
    internalErrorMessages.value = results
    isValidating.value = false
    isPristine.value = silent
    return results
  }

  function resetValidation() {
    run++
    isPristine.value = true
    isValidating.value = false
    internalErrorMessages.value = []
  }

  async function reset() {
    model.value = options.emptyValue ? options.emptyValue() : null
    await nextTick()
    resetValidation()
  }

  // Validación al escribir (input / invalid-input).
  watch(validationModel, () => {
    if (!(validateOn.value.input || (validateOn.value.invalidInput && isValid.value === false))) return
    if (validationModel.value != null) {
      validate()
    } else if (isFocused.value) {
      const stop = watch(isFocused, (val) => {
        if (!val) validate()
        stop()
      })
    }
  })
  // Validación al salir del campo.
  watch(isFocused, (val) => {
    if (!val && validateOn.value.blur) validate()
  })

  const field: FormField = { id: '', validate: () => validate(), reset, resetValidation, isValid, errorMessages }
  onMounted(async () => {
    field.id = uid.value
    form?.register(field)
    if (!validateOn.value.lazy) await validate(!validateOn.value.eager)
  })
  onBeforeUnmount(() => form?.unregister(field.id))

  /* --- mensajes (VInput / VMessages) --- */
  const shownErrors = computed(() =>
    wrap(props.errorMessages).length || (!isPristine.value && errorMessages.value.length) ? errorMessages.value : [],
  )
  const hasError = computed(() => !!props.error || shownErrors.value.length > 0)
  const messages = computed<{ type: 'error' | 'hint'; list: string[] }>(() => {
    if (shownErrors.value.length) return { type: 'error', list: shownErrors.value }
    if (props.hint && (props.persistentHint || isFocused.value)) return { type: 'hint', list: [props.hint] }
    return { type: 'hint', list: wrap(props.messages) }
  })
  /** ¿Pintar la zona de detalles? `hasSlot` indica si el componente recibe slot `details`/`message`. */
  const showDetails = (hasSlot = false) =>
    props.hideDetails === true ? false : props.hideDetails === 'auto' ? messages.value.list.length > 0 || hasSlot : true

  /* --- foco: se enlaza al elemento raíz del campo --- */
  const focusHandlers = {
    onFocusin: () => (isFocused.value = true),
    onFocusout: (e: FocusEvent) => {
      const root = e.currentTarget as HTMLElement | null
      if (root && e.relatedTarget instanceof Node && root.contains(e.relatedTarget)) return
      isFocused.value = false
    },
  }

  return {
    errorMessages,
    shownErrors,
    hasError,
    messages,
    showDetails,
    isDirty: computed(() => model.value != null && model.value !== '' && !(Array.isArray(model.value) && !model.value.length)),
    isDisabled,
    isReadonly,
    isFocused,
    isPristine,
    isValid,
    isValidating,
    focusHandlers,
    validate,
    reset,
    resetValidation,
    /** Lo que expone cada campo por `ref`, como en Vuetify. */
    expose: { validate, reset, resetValidation, isValid, errorMessages, isPristine, isValidating },
  }
}
