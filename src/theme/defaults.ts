import type { ThemeColors, ThemeDefinition } from './types'

/** Tema claro por defecto: neutros fríos y acento azul, estética de IDE. */
export const lightColors: ThemeColors = {
  accent: '#3574f0',
  accentHover: '#3369d6',
  accentPressed: '#315fbd',
  accentSubtle: '#edf3ff',
  onAccent: '#ffffff',
  focus: '#3574f0',

  bgCanvas: '#ffffff',
  bgPanel: '#f7f8fa',
  bgElevated: '#ffffff',
  bgSunken: '#ebecf0',
  bgHover: '#dfe1e5',
  bgPressed: '#d3d5db',
  bgSelected: '#d4e2ff',
  bgSelectedInactive: '#dfe1e5',
  bgInput: '#ffffff',
  bgScrim: 'rgb(0 0 0 / 0.25)',

  border: '#ebecf0',
  borderStrong: '#dfe1e5',
  borderControl: '#c9ccd6',
  borderControlHover: '#a8adbd',

  text: '#000000',
  textSecondary: '#6c707e',
  textDisabled: '#a8adbd',
  textLink: '#2e55a3',
  icon: '#6c707e',

  success: '#208a3c',
  successBg: '#f2fcf3',
  successBorder: '#c5e5cc',
  warning: '#c27d04',
  warningBg: '#fffaeb',
  warningBorder: '#fed277',
  error: '#db3b4b',
  errorBg: '#fff7f7',
  errorBorder: '#fad4d8',
  info: '#3574f0',
  infoBg: '#f5f8fe',
  infoBorder: '#c2d6fc',

  shadowPopup: '0 4px 14px rgb(0 0 0 / 0.12), 0 0 0 1px rgb(0 0 0 / 0.06)',
  shadowDialog: '0 12px 40px rgb(0 0 0 / 0.18), 0 0 0 1px rgb(0 0 0 / 0.06)',

  chart1: '#3574f0',
  chart2: '#f47230',
  chart3: '#00b894',
  chart4: '#f2a600',
  chart5: '#ee7fac',
  chart6: '#008a17',
  chartGrid: '#ebecf0',

  synKeyword: '#0033b3',
  synString: '#067d17',
  synNumber: '#1750eb',
  synComment: '#8c8c8c',
  synFunction: '#00627a',
  synType: '#000000',
  synProp: '#871094',
}

/** Tema oscuro por defecto. */
export const darkColors: ThemeColors = {
  accent: '#3574f0',
  accentHover: '#366ace',
  accentPressed: '#375fad',
  accentSubtle: '#25324d',
  onAccent: '#ffffff',
  focus: '#3574f0',

  bgCanvas: '#1e1f22',
  bgPanel: '#2b2d30',
  bgElevated: '#2b2d30',
  bgSunken: '#1e1f22',
  bgHover: '#393b40',
  bgPressed: '#43454a',
  bgSelected: '#2e436e',
  bgSelectedInactive: '#393b40',
  bgInput: '#1e1f22',
  bgScrim: 'rgb(0 0 0 / 0.45)',

  border: '#1e1f22',
  borderStrong: '#393b40',
  borderControl: '#4e5157',
  borderControlHover: '#5a5d63',

  text: '#dfe1e5',
  textSecondary: '#868a91',
  textDisabled: '#5a5d63',
  textLink: '#548af7',
  icon: '#ced0d6',

  success: '#5fad65',
  successBg: '#253627',
  successBorder: '#375239',
  warning: '#e0a03a',
  warningBg: '#3d3223',
  warningBorder: '#5e4d33',
  error: '#e55765',
  errorBg: '#402929',
  errorBorder: '#5e3838',
  info: '#548af7',
  infoBg: '#25324d',
  infoBorder: '#35538f',

  shadowPopup: '0 4px 14px rgb(0 0 0 / 0.4), 0 0 0 1px #43454a',
  shadowDialog: '0 12px 40px rgb(0 0 0 / 0.5), 0 0 0 1px #43454a',

  chart1: '#548af7',
  chart2: '#e76624',
  chart3: '#00a888',
  chart4: '#d28e05',
  chart5: '#e24d8b',
  chart6: '#0aac23',
  chartGrid: '#393b40',

  synKeyword: '#cf8e6d',
  synString: '#6aab73',
  synNumber: '#2aacb8',
  synComment: '#7a7e85',
  synFunction: '#56a8f5',
  synType: '#bcbec4',
  synProp: '#c77dbb',
}

/** Raíces internas (no se listan). `light` y `dark` heredan de ellas, así se pueden sobrescribir parcialmente. */
export const rootThemes: Record<string, ThemeDefinition> = {
  __light: { dark: false, colors: { ...lightColors } },
  __dark: { dark: true, colors: { ...darkColors } },
}

export const defaultThemes: Record<string, ThemeDefinition> = {
  light: { dark: false, label: 'Claro', extends: '__light' },
  dark: { dark: true, label: 'Oscuro', extends: '__dark' },
}
