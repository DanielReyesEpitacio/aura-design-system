/** Colores que define un tema. Cada clave se publica como variable CSS `--au-<clave-en-kebab>`. */
export interface ThemeColors {
  /* acento */
  accent: string
  accentHover: string
  accentPressed: string
  accentSubtle: string
  onAccent: string
  focus: string
  /* superficies */
  bgCanvas: string
  bgPanel: string
  bgElevated: string
  bgSunken: string
  bgHover: string
  bgPressed: string
  bgSelected: string
  bgSelectedInactive: string
  bgInput: string
  bgScrim: string
  /* bordes */
  border: string
  borderStrong: string
  borderControl: string
  borderControlHover: string
  /* texto */
  text: string
  textSecondary: string
  textDisabled: string
  textLink: string
  icon: string
  /* estados */
  success: string
  successBg: string
  successBorder: string
  warning: string
  warningBg: string
  warningBorder: string
  error: string
  errorBg: string
  errorBorder: string
  info: string
  infoBg: string
  infoBorder: string
  /* elevación */
  shadowPopup: string
  shadowDialog: string
  /* gráficos (orden fijo, validado para daltonismo) */
  chart1: string
  chart2: string
  chart3: string
  chart4: string
  chart5: string
  chart6: string
  chartGrid: string
  /* sintaxis */
  synKeyword: string
  synString: string
  synNumber: string
  synComment: string
  synFunction: string
  synType: string
  synProp: string
}

export type ThemeColorKey = keyof ThemeColors

/** Definición de un tema tal y como se registra. Todo es opcional: lo que falte se hereda. */
export interface ThemeDefinition {
  /** Tema oscuro (fija `color-scheme`). Por defecto, el del tema base. */
  dark?: boolean
  /** Tema del que hereda. Por defecto `dark` si `dark: true`, si no `light`. */
  extends?: string
  /** Nombre legible para selectores. */
  label?: string
  /** Colores. Si das `accent`, sus tonos derivados (hover, pulsado, selección, foco…) se calculan solos. */
  colors?: Partial<ThemeColors>
  /** Cualquier otra variable de diseño, con o sin prefijo: `{ 'radius-md': '6px' }` → `--au-radius-md`. */
  variables?: Record<string, string>
}

export interface ResolvedTheme {
  name: string
  label: string
  dark: boolean
  colors: ThemeColors
  variables: Record<string, string>
}

export interface ThemeOptions {
  /** Tema inicial, o `'system'` para seguir la preferencia del sistema operativo. Por defecto `'system'`. */
  defaultTheme?: string
  /** Qué temas usar en modo sistema. Por defecto `{ light: 'light', dark: 'dark' }`. */
  system?: { light: string; dark: string }
  /** Temas adicionales o sobrescrituras de `light` / `dark`. */
  themes?: Record<string, ThemeDefinition>
  /** Clave de `localStorage` para recordar la elección; `false` para no guardarla. Por defecto `'aura-theme'`. */
  storageKey?: string | false
  /**
   * Cómo se pasa de un tema a otro: `'reveal'` (círculo que crece desde el clic),
   * `'fade'` (fundido) o `'none'`. Por defecto `'reveal'`. Usa View Transitions;
   * sin soporte o con movimiento reducido, el cambio es inmediato.
   */
  transition?: 'reveal' | 'fade' | 'none'
  /** Nonce CSP para la etiqueta `<style>` generada. */
  cspNonce?: string
}
