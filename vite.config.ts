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

/**
 * Documentación: a cada `<Example>` sin `code` le pone como código el contenido de su plantilla,
 * así todos los ejemplos tienen «Ver código» sin copiarlo a mano.
 */
function exampleCode(): Plugin {
  const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const dedent = (t: string) => {
    const lines = t.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n')
    const min = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length))
    return lines.map((l) => l.slice(min)).join('\n')
  }
  /** Fin de la etiqueta de apertura (respeta comillas en los atributos). */
  const tagEnd = (s: string, from: number) => {
    let q = ''
    for (let i = from; i < s.length; i++) {
      const ch = s[i]
      if (q) { if (ch === q) q = '' }
      else if (ch === '"' || ch === "'") q = ch
      else if (ch === '>') return i
    }
    return -1
  }
  return {
    name: 'aura:example-code',
    enforce: 'pre',
    transform(src, id) {
      if (!/[\\/]src[\\/]docs[\\/].*\.vue$/.test(id) || !src.includes('<Example')) return
      let out = ''
      let pos = 0
      const re = /<Example\b/g
      let m: RegExpExecArray | null
      while ((m = re.exec(src))) {
        const end = tagEnd(src, m.index)
        if (end < 0) break
        const open = src.slice(m.index, end)
        if (/\s:?code=/.test(open) || src[end - 1] === '/') continue
        // cierre que le corresponde (por si hubiera <Example> anidados)
        let depth = 1
        let i = end + 1
        const tags = /<(\/?)Example\b/g
        tags.lastIndex = i
        let t: RegExpExecArray | null
        while (depth && (t = tags.exec(src))) {
          depth += t[1] ? -1 : 1
          i = t.index
        }
        if (depth) break
        const inner = dedent(src.slice(end + 1, i))
        out += src.slice(pos, end) + ` code="${esc(inner)}"`
        pos = end
        re.lastIndex = end
      }
      return pos ? out + src.slice(pos) : undefined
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
      plugins: [exampleCode(), vue()],
      base: './',
      build: { outDir: 'dist-docs' },
    }
  }

  return {
    plugins: [exampleCode(), vue(), emitFontsCss()],
    build: {
      outDir: 'dist',
      copyPublicDir: false,
      cssCodeSplit: false,
      lib: {
        entry: root('./src/lib.ts'),
        formats: ['es'],
        fileName: 'aura-design-system',
        cssFileName: 'style',
      },
      rolldownOptions: {
        // Lo que la app ya tiene (o instala npm como dependencia) no se mete en el bundle.
        external: [/^vue($|\/)/, /^@vuetify\/v0($|\/)/],
      },
    },
  }
})
