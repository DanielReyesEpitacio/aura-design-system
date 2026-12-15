/**
 * Máscaras de entrada usadas por AuMaskInput.
 *
 * Símbolos de la máscara:
 * - `#` dígito
 * - `A` letra (se pasa a mayúscula) · `a` letra (se pasa a minúscula)
 * - `N` letra o dígito (mayúscula) · `n` letra o dígito (minúscula)
 * - `X` cualquier carácter
 * - `\` escapa el siguiente símbolo para que sea literal
 * Cualquier otro carácter es literal y se inserta solo.
 *
 * @example
 * ```ts
 * const m = createMask('(###) ###-####')
 * m.mask('5551234567')   // '(555) 123-4567'
 * m.unmask('(555) 123-4567') // '5551234567'
 * ```
 */

/** Máscaras con nombre listas para usar en la prop `mask`. */
export const maskPresets = {
  'credit-card': '#### - #### - #### - ####',
  date: '##/##/####',
  'date-time': '##/##/#### ##:##',
  'iso-date': '####-##-##',
  'iso-date-time': '####-##-## ##:##',
  phone: '(###) ### - ####',
  social: '###-##-####',
  time: '##:##',
  'time-with-seconds': '##:##:##',
} as const
export type MaskPreset = keyof typeof maskPresets

type Token = { test: (c: string) => boolean; transform?: (c: string) => string }
const tokens: Record<string, Token> = {
  '#': { test: (c) => /\d/.test(c) },
  A: { test: (c) => /[a-zñáéíóúü]/i.test(c), transform: (c) => c.toLocaleUpperCase() },
  a: { test: (c) => /[a-zñáéíóúü]/i.test(c), transform: (c) => c.toLocaleLowerCase() },
  N: { test: (c) => /[0-9a-zñáéíóúü]/i.test(c), transform: (c) => c.toLocaleUpperCase() },
  n: { test: (c) => /[0-9a-zñáéíóúü]/i.test(c), transform: (c) => c.toLocaleLowerCase() },
  X: { test: () => true },
}

type Part = { literal: string } | { token: Token }

function parse(mask: string): Part[] {
  const parts: Part[] = []
  for (let i = 0; i < mask.length; i++) {
    const c = mask[i]!
    if (c === '\\' && i + 1 < mask.length) parts.push({ literal: mask[++i]! })
    else if (tokens[c]) parts.push({ token: tokens[c]! })
    else parts.push({ literal: c })
  }
  return parts
}

export interface Mask {
  /** Aplica la máscara a un texto (ignora lo que no encaja). */
  mask: (text: string) => string
  /** Quita los literales de la máscara y deja sólo lo que escribió el usuario. */
  unmask: (text: string) => string
  /** El texto rellena la máscara entera. */
  isComplete: (text: string) => boolean
  /** Longitud máxima del texto con máscara. */
  length: number
}

/** Crea una máscara a partir de su patrón o del nombre de un preset. */
export function createMask(pattern: string | MaskPreset): Mask {
  const source = (maskPresets as Record<string, string>)[pattern] ?? pattern
  const parts = parse(source)

  function mask(text: string) {
    let out = ''
    let i = 0
    for (const part of parts) {
      if (i >= text.length) break
      if ('literal' in part) {
        out += part.literal
        if (text[i] === part.literal) i++
        continue
      }
      // Busca el siguiente carácter que encaje con el token.
      while (i < text.length && !part.token.test(text[i]!)) i++
      if (i >= text.length) break
      out += part.token.transform ? part.token.transform(text[i]!) : text[i]!
      i++
    }
    return out
  }

  function unmask(text: string) {
    const masked = mask(text)
    let out = ''
    parts.forEach((part, i) => {
      if ('token' in part && i < masked.length) out += masked[i]
    })
    return out
  }

  return {
    mask,
    unmask,
    isComplete: (text) => mask(text).length === parts.length,
    length: parts.length,
  }
}
