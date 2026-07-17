import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

// Pyodide runs from self-hosted assets (no CDN) so challenge validation
// works offline. Only the runtime files are copied — not the whole package.
const PYODIDE_ASSETS_GLOB =
  'node_modules/pyodide/{pyodide.asm.mjs,pyodide.asm.wasm,python_stdlib.zip,pyodide-lock.json}'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/code-survival/' : '/',
  plugins: [
    react(),
    tailwindcss(),
    viteStaticCopy({
      targets: [
        {
          src: PYODIDE_ASSETS_GLOB,
          dest: 'pyodide',
          // Flat copy — drop the node_modules/pyodide/ prefix so files land
          // directly in dist/pyodide/.
          rename: { stripBase: true },
        },
      ],
    }),
  ],
  optimizeDeps: {
    exclude: ['pyodide'],
  },
}))
