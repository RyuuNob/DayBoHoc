import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: {
    outDir: 'docs',
    chunkSizeWarningLimit: 1800,
    rolldownOptions: {
      onwarn(w, log) {
        if (w.code !== 'MODULE_LEVEL_DIRECTIVE') log(w)
      },
    },
  },
})
