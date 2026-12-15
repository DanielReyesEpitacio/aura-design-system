import type { ThemeDefinition } from '../components'

/** Temas de ejemplo que registra la documentación además de `light` y `dark`. */
export const exampleThemes: Record<string, ThemeDefinition> = {
  // Colores propios: se usan como color="secondary" / color="brand" en cualquier componente.
  // Los demás temas los heredan de light / dark.
  light: { colors: { secondary: '#d6336c', brand: '#0f9d8a' } },
  dark: { colors: { secondary: '#f06595', brand: '#38c9b4' } },
  violeta: {
    label: 'Violeta',
    colors: { accent: '#7c5cff', chart1: '#7c5cff' },
    variables: { 'radius-md': '6px', 'radius-lg': '10px' },
  },
  bosque: {
    label: 'Bosque',
    colors: { accent: '#1f8a5b', chart1: '#1f8a5b', bgPanel: '#f5f8f6', bgSunken: '#e8efea', border: '#e3ebe6', borderStrong: '#d3ded7' },
  },
  medianoche: {
    label: 'Medianoche',
    dark: true,
    colors: {
      accent: '#38bdf8',
      bgCanvas: '#0b1120', bgPanel: '#111a2e', bgElevated: '#16213a', bgSunken: '#0b1120',
      bgHover: '#1c2a47', bgPressed: '#233455', bgSelectedInactive: '#1c2a47', bgInput: '#0b1120',
      border: '#0b1120', borderStrong: '#1e2c4a', borderControl: '#2c3d60', borderControlHover: '#3b4f78',
      text: '#e2e8f0', textSecondary: '#8b9ab4', icon: '#b6c2d9', chartGrid: '#1e2c4a',
    },
  },
  contraste: {
    label: 'Alto contraste',
    dark: true,
    colors: {
      accent: '#ffd400', text: '#ffffff', textSecondary: '#d0d0d0', icon: '#ffffff',
      bgCanvas: '#000000', bgPanel: '#000000', bgElevated: '#0a0a0a', bgSunken: '#000000', bgInput: '#000000',
      bgHover: '#262626', bgPressed: '#333333', bgSelectedInactive: '#262626',
      border: '#8a8a8a', borderStrong: '#bdbdbd', borderControl: '#e0e0e0', borderControlHover: '#ffffff',
    },
  },
}
