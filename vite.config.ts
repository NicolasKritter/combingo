import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
export default defineConfig({
  root: 'src',
  plugins: [
    tailwindcss(),
  ],
  base: '/combingo/',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
})
