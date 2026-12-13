import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig, type Plugin } from 'vite'

const root = (path: string) => fileURLToPath(new URL(path, import.meta.url))

/**
 * Publica `fonts.css` tal cual (con sus @import a @fontsource) para que sea el bundler
 * de la app quien resuelva las fuentes, en vez de meterlas dentro del paquete.
 */
function emitFontsCss(): Plugin {
  return {
    name: 'aura:fonts-css',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'fonts.css', source: readFileSync(root('./src/styles/fonts.css'), 'utf-8') })
    },
  }
}

// https://vite.dev/config/
//  - `pnpm dev`         → documentación (index.html + src/main.ts)
//  - `pnpm build`       → librería en dist/ (lo que se publica en npm)
//  - `pnpm build:docs`  → web de documentación en dist-docs/
export default defineConfig(({ mode }) => {
  if (mode === 'docs') {
    return {
      plugins: [vue()],
      base: './',
      build: { outDir: 'dist-docs' },
    }
  }

  return {
    plugins: [vue(), emitFontsCss()],
    build: {
      outDir: 'dist',
      copyPublicDir: false,
      cssCodeSplit: false,
      lib: {
        entry: root('./src/lib.ts'),
        formats: ['es'],
        fileName: 'aura-ui',
        cssFileName: 'style',
      },
      rolldownOptions: {
        // Lo que la app ya tiene (o instala npm como dependencia) no se mete en el bundle.
        external: [/^vue($|\/)/, /^@vuetify\/v0($|\/)/],
      },
    },
  }
})
